import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {stripTypeScriptTypes} from 'node:module';
import {performance} from 'node:perf_hooks';
import {Client} from 'pg';
import {pgConfig,preflightPg} from '../../guard.mjs';
const root=new URL('../../../../',import.meta.url);
const topics={'13.03.01':['parameterized-raw-sql','ts'],'13.03.02':['bounded-adapter-pool','ts'],'13.03.04':['expand-backfill-contract-prisma','sql'],'13.03.05':['prisma-multi-schema-boundaries','prisma'],'13.03.06':['safe-prisma-query-telemetry','ts'],'13.03.07':['typed-tenant-repository-contract','ts']};
function pair(id){
 const [slug,lang]=topics[id];
 const read=p=>readFileSync(new URL(p,root),'utf8').replaceAll('\r\n','\n');
 const article=read('drafts/p4/lessons/'+id+'.mdx');
 const base='drafts/p4/labs/'+slug+'/';
 const red=read(base+'starter.'+lang),green=read(base+'solution.'+lang),acceptance=read(base+'acceptance.md');
 const fence=String.fromCharCode(96).repeat(3);
 const snippets=[...article.matchAll(new RegExp(fence+lang+'\\n([\\s\\S]*?)\\n'+fence,'g'))].map(m=>m[1].trim());
 assert.deepEqual(snippets,[red.trim(),green.trim()]);
 assert.ok(acceptance.startsWith('# '+id+' '));
 return {red,green,sourceDigest:createHash('sha256').update(JSON.stringify([article,red,green,acceptance])).digest('hex')};
}
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
function compile(source,args,tail){
 const code=stripTypeScriptTypes(source.replace(/^export /gm,''),{mode:'strip'});
 return new AsyncFunction(...args,code+'\n'+tail);
}
function receipt(id,p,checks,remaining){
 console.log('ADVANCED_TOPIC '+JSON.stringify({id,sourceDigest:p.sourceDigest,checks,remaining,publicationApproved:false}));
}
const mode=process.env.ACADEMY_ADVANCED_STAGE;
assert.ok(['owner','learner'].includes(mode),'Explicit advanced stage required');
const url=pgConfig();
const pg=new Client({connectionString:url});
await pg.connect();
try{
 await preflightPg(pg);
 const {rows}=await pg.query("SELECT current_user AS role, has_schema_privilege(current_user,'public','CREATE') AS can_create");
 assert.equal(rows[0].role,mode==='owner'?'academy_prisma_owner':'academy_prisma_learner');
 assert.equal(rows[0].can_create,mode==='owner');
}catch(e){await pg.end();throw e;}
test.after(async()=>pg.end());
if(mode==='owner'){
 test('13.03.05 exact multi-schema CLI migration and grants',{timeout:120000},async()=>{
  const p=pair('13.03.05'),dir=mkdtempSync(join(tmpdir(),'academy-multi-schema-'));
  const cli=fileURLToPath(new URL('../node_modules/prisma/build/index.js',import.meta.url));
  function diff(source){
   const file=join(dir,'schema.prisma');writeFileSync(file,source);
   const result=spawnSync(process.execPath,[cli,'migrate','diff','--from-empty','--to-schema',file,'--script'],{cwd:dir,encoding:'utf8',timeout:60000});
   assert.equal(result.status,0,'Prisma schema diff failed');return result.stdout;
  }
  try{
   const red=diff(p.red),green=diff(p.green);
   // Check physical catalog rather than relying on CLI SQL formatting.
   await pg.query('BEGIN');
   try {
    await pg.query(red);
    assert.equal((await pg.query("SELECT to_regclass('public.\"AuditEvent\"') IS NOT NULL AS present")).rows[0].present,true);
    assert.equal((await pg.query("SELECT to_regclass('audit.\"AuditEvent\"') IS NULL AS missing")).rows[0].missing,true);
   } finally { await pg.query('ROLLBACK'); }
   await pg.query(green);
   assert.deepEqual((await pg.query("SELECT schemaname,tablename FROM pg_tables WHERE schemaname IN ('app','audit') ORDER BY schemaname,tablename")).rows,[{schemaname:'app',tablename:'Task'},{schemaname:'audit',tablename:'AuditEvent'}]);
   await pg.query('INSERT INTO audit."AuditEvent" (action) VALUES (\'synthetic\')');
   await pg.query('INSERT INTO app."Task" (title) VALUES (\'synthetic\')');
   await pg.query('REVOKE ALL ON SCHEMA audit FROM PUBLIC; GRANT USAGE ON SCHEMA app TO academy_prisma_learner; GRANT SELECT ON app."Task" TO academy_prisma_learner');
   assert.equal((await pg.query('SELECT count(*)::int AS n FROM audit."AuditEvent"')).rows[0].n,1);
   receipt('13.03.05',p,['exact red/green CLI schema diff','physical app and audit schemas','owner audit access','explicit app grants'],['generated multi-schema client and dedicated audit service role']);
  }finally{rmSync(dir,{recursive:true,force:true});}
 });
 test('13.03.04 real expand/backfill/contract and old writer regression',{timeout:60000},async()=>{
  const p=pair('13.03.04');
  await pg.query('BEGIN');
  try{
   await pg.query('CREATE TABLE training_tasks (id integer PRIMARY KEY)');
   await pg.query('INSERT INTO training_tasks VALUES (1),(2)');
   await pg.query('SAVEPOINT red');
   await assert.rejects(pg.query(p.red),e=>e.code==='23502');
   await pg.query('ROLLBACK TO SAVEPOINT red');
   const stages=p.green.split(';').map(s=>s.trim()).filter(Boolean);
   assert.equal(stages.length,3);
   await pg.query(stages[0]);
   await pg.query('INSERT INTO training_tasks (id) VALUES (3)');
   await pg.query(stages[1]);await pg.query(stages[1]);
   assert.deepEqual((await pg.query('SELECT priority FROM training_tasks ORDER BY id')).rows,[{priority:1},{priority:1},{priority:1}]);
   await pg.query('INSERT INTO training_tasks (id,priority) VALUES (4,2)');
   await pg.query(stages[2]);
   await pg.query('SAVEPOINT old_writer');
   await assert.rejects(pg.query('INSERT INTO training_tasks (id) VALUES (5)'),e=>e.code==='23502');
   await pg.query('ROLLBACK TO SAVEPOINT old_writer');
   assert.equal((await pg.query('SELECT count(*)::int AS n FROM training_tasks')).rows[0].n,4);
  }finally{await pg.query('ROLLBACK');}
  assert.equal((await pg.query("SELECT to_regclass('public.training_tasks') AS relation")).rows[0].relation,null);
  receipt('13.03.04',p,['red NOT NULL fails','old writer during expansion','idempotent backfill','upgraded writer','old writer denied after contract','rollback cleanup'],['deployed migration coordination and production lock duration']);
 });
}else{
 const {PrismaClient,Prisma}=await import('../generated/topic-data/client.ts');
 const {PrismaPg}=await import('@prisma/adapter-pg');
 const db=new PrismaClient({adapter:new PrismaPg({connectionString:url})});
 test.after(async()=>db.$disconnect());
 const a='alpha',b='beta';
 async function seed(){
  await db.task.deleteMany();await db.owner.deleteMany();
  await db.owner.createMany({data:[{id:1,displayName:'Alpha',passwordHash:'fake-secret',internalRole:'private'},{id:2,displayName:'Beta',passwordHash:'fake-secret',internalRole:'private'}]});
  await db.task.createMany({data:[{id:1,tenantId:a,title:"O'Reilly shared",projectId:1,ownerId:1},{id:2,tenantId:a,title:'shared',projectId:1,ownerId:1},{id:99,tenantId:b,title:'shared',projectId:1,ownerId:2}]});
 }
 test('13.03.01 exact tagged SQL binds values and scopes rows',{timeout:60000},async()=>{
  await seed();const p=pair('13.03.01');
  const run=s=>compile(s,['prisma','Prisma','search','trustedTenantId'],'return tasks;');
  const red=run(p.red),green=run(p.green);
  assert.ok((await red(db,Prisma,'shared',a)).some(x=>x.id===99));
  assert.deepEqual((await green(db,Prisma,'shared',a)).map(x=>x.id),[2,1]);
  assert.deepEqual((await green(db,Prisma,"O'Reilly",a)).map(x=>x.id),[1]);
  assert.deepEqual((await green(db,Prisma,"x' OR TRUE --",a)),[]);
  assert.deepEqual((await green(db,Prisma,'',a)).map(x=>x.id),[2,1]);
  assert.deepEqual((await green(db,Prisma,'shared',b)).map(x=>x.id),[99]);
  receipt('13.03.01',p,['red cross-tenant leak','bound apostrophe and injection-like values','empty search scoped','two tenants'],['database log redaction inspection']);
 });
 test('13.03.02 exact pool lifecycle with twenty synthetic requests',{timeout:60000},async()=>{
  const p=pair('13.03.02'),created=[],adapters=[];
  const Adapter=function(config){adapters.push({...config,connectionString:'[redacted]'});return new PrismaPg(config);};
  const TrackedClient=function(config){const client=new PrismaClient(config);created.push(client);return client;};
  const env={env:{DATABASE_URL:url}};
  const args=['PrismaPg','PrismaClient','process'];
  try{
   const factory=await compile(p.red,args,'return getDb;')(Adapter,TrackedClient,env);
   const clients=Array.from({length:20},()=>factory());
   assert.equal(new Set(clients).size,20);assert.equal(adapters.length,20);
   await Promise.all(clients.map(c=>c.$disconnect()));created.length=0;adapters.length=0;
   const start=performance.now();
   const client=await compile(p.green,args,'return prisma;')(Adapter,TrackedClient,env);
   const pids=await Promise.all(Array.from({length:20},()=>client.$queryRawUnsafe('SELECT pg_backend_pid() AS pid')));
   const distinct=new Set(pids.map(x=>x[0].pid)).size;
   assert.equal(created.length,1);assert.equal(adapters.length,1);
   assert.equal(adapters[0].max,5);assert.equal(adapters[0].connectionTimeoutMillis,3000);
   assert.ok(distinct>=1&&distinct<=5);
   await client.$disconnect();
   const {rows}=await pg.query("SELECT setting::int AS max FROM pg_settings WHERE name='max_connections'");
   assert.ok(rows[0].max>0);
   console.log('POOL_MEASURE '+JSON.stringify({requests:20,clients:1,observedBackendPids:distinct,elapsedMs:performance.now()-start,replicaPoolBudget:50,serverMaxConnections:rows[0].max}));
   receipt('13.03.02',p,['red constructs twenty clients','green constructs one client','twenty real queries','configured max five','disconnect'],['pool wait-time instrumentation','replica reserve and external pooler qualification']);
  }finally{await Promise.all(created.map(c=>c.$disconnect()));}
 });
 test('13.03.05 learner cannot read audit schema',{timeout:60000},async()=>{
  assert.equal((await pg.query('SELECT title FROM app."Task"')).rows[0].title,'synthetic');
  await assert.rejects(pg.query('SELECT action FROM audit."AuditEvent"'),e=>e.code==='42501');
  receipt('13.03.05',pair('13.03.05'),['learner app read allowed','audit read denied'],['dedicated audit service role and generated client']);
 });
 test('13.03.06 exact safe diagnostic with concurrent failed queries',{timeout:60000},async()=>{
  const p=pair('13.03.06'),fake='FAKE_SECRET_PRIVATE_DOCUMENT_987654',events=[],counts=[],logs=[];
  const adapter=new PrismaPg({connectionString:url});
  const red=await compile(p.red,['PrismaClient','adapter','process','console'],'return prisma;')(PrismaClient,adapter,{env:{DATABASE_URL:fake}},{log:(...args)=>logs.push(args)});
  try{assert.ok(JSON.stringify(logs).includes(fake));}finally{await red.$disconnect();}
  const result=await compile(p.green,['PrismaClient','adapter','metrics','trace'],'return {prisma,runObserved};')(PrismaClient,new PrismaPg({connectionString:url}),{increment:x=>counts.push(x)},{record:x=>events.push(x)});
  try{
   const ids=['a'.repeat(32),'b'.repeat(32)];
   const outcomes=await Promise.allSettled(ids.map(id=>result.runObserved(id,()=>result.prisma.$queryRaw`SELECT CAST(${fake} AS integer)`)));
   assert.ok(outcomes.every(x=>x.status==='rejected'&&x.reason.message==='Database operation failed'&&!x.reason.cause));
   assert.deepEqual(counts,['database.error.count','database.error.count']);
   assert.deepEqual(events.map(e=>e.correlationId).sort(),ids);
   assert.ok(events.every(e=>e.operation==='database'&&e.outcome==='error'));
   assert.ok(!JSON.stringify([events,counts,outcomes.map(x=>({message:x.reason.message,stack:x.reason.stack}))]).includes(fake));
   assert.equal(await result.runObserved(ids[0],async()=>42),42);
   await assert.rejects(result.runObserved(fake,async()=>42),/Invalid correlation ID/);
   assert.equal(counts.length,2);
   receipt('13.03.06',p,['synthetic red credential leak','two real failed queries','safe bounded counters','request correlation IDs','sanitized exception','successful operation','invalid correlation rejected'],['real monitoring exporter and retention review']);
  }finally{await result.prisma.$disconnect();}
 });
 test('13.03.07 exact typed repository runtime tenant boundary',{timeout:60000},async()=>{
  await seed();const p=pair('13.03.07');
  const red=await compile(p.red,[],'return tasksRepo;')();
  const green=await compile(p.green,[],'return createTaskReader;')();
  assert.ok((await red(db).findMany()).some(x=>x.id===99));
  const reader=green(db);
  assert.deepEqual(await reader.list({verifiedTenantId:a}),[{id:1,title:"O'Reilly shared"},{id:2,title:'shared'}]);
  assert.deepEqual(await reader.list({verifiedTenantId:b}),[{id:99,title:'shared'}]);
  await assert.rejects(reader.list({verifiedTenantId:''}),/Unauthorized tenant/);
  await assert.rejects(reader.list(undefined),TypeError);
  receipt('13.03.07',p,['red unscoped read','alpha and beta isolation','bounded projection','missing tenant denied'],['generated-client static typecheck','verified HTTP actor boundary']);
 });
}
