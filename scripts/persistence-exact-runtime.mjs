/** Execute exact learner excerpts and independent scaled fixtures. No publication authority. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {spawnSync,execFileSync} from 'node:child_process';
import {performance} from 'node:perf_hooks';
import {connectionEnvironment,runSqlPair} from './persistence-sql-runner.mjs';
import {latencySummary} from './pg-performance-evidence.mjs';
import {archiveDigest,restoreVerifiedArchive} from './pg-backup-integrity.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),read=p=>readFileSync(join(root,p),'utf8'),hash=x=>createHash('sha256').update(x).digest('hex');
export const supported=['12.04.01','12.04.02','12.04.03','12.04.04','12.04.05','12.04.06','12.04.07','12.04.08','12.05.03','12.05.04','12.05.05','12.05.06','12.05.07','12.05.08'];
export function loadContract(id,readSource=read){
 assert.ok(supported.includes(id));const folder=id.startsWith('12.04')?'postgresql-performance':'postgresql-operations',manifest=JSON.parse(readSource('examples/'+folder+'/module.json'));
 const topic=manifest.lessons.find(t=>t.id===id);assert.ok(topic);const base='drafts/postgresql/labs/'+topic.slug+'/',lesson='drafts/postgresql/lessons/'+id+'.mdx',acceptance=base+(topic.qualificationKind==='sql-contract'?'acceptance.sql':'acceptance.md');
 const paths=[lesson,base+'starter.sql',base+'solution.sql',acceptance,manifest.fixture];
 const [article,red,green,contract,fixture]=paths.map(readSource);
 const fence=String.fromCharCode(96).repeat(3);assert.deepEqual([...article.matchAll(new RegExp(fence+'sql\\n([\\s\\S]*?)\\n'+fence,'g'))].map(m=>m[1].trim()),[red.trim(),green.trim()]);
 return {id,topic,red,green,contract,fixture,bindings:paths.map((path,i)=>({path,sha256:hash([article,red,green,contract,fixture][i])}))};
}
export function validateObservation(id,result){
 assert.ok(supported.includes(id));assert.equal(result.instructorPassed,true);assert.equal(result.starterDeficiencyObserved,true);assert.equal(result.publicationApproved,false);
 if(['12.04.02','12.04.03','12.04.04','12.04.06','12.05.03','12.05.04'].includes(id)){assert.equal(result.starterRejected,true);assert.equal(result.scope,'single-session-sql');}
 if(id==='12.04.01'){assert.equal(result.plans.length,3);assert.equal(result.estimatedOnly,true);}
 if(id==='12.04.05')assert.deepEqual(result.scenarios.map(s=>[s.parents,s.redCalls,s.greenCalls,s.rows]),[[1,2,1,2],[10,11,1,20],[100,101,1,200]]);
 if(id==='12.04.07'){assert.equal(result.remaining,19500);assert.equal(result.vacuumObserved,true);}
 if(id==='12.04.08'){assert.equal(result.baseline.samples,20);assert.equal(result.indexed.samples,20);assert.equal(result.resultParity,true);assert.equal(result.performanceWinAsserted,false);}
 if(id==='12.05.05'){assert.equal(result.createRoleSqlstate,'42501');assert.equal(result.privateSchemaSqlstate,'42501');}
 if(id==='12.05.06'){assert.equal(result.actualPoolerTested,true);assert.equal(result.transactionModeTempTableLost,true);assert.equal(result.sessionModeTempTableRetained,true);assert.deepEqual(result.sessionFeatures,{temp:true,listening:true,prepared:true,advisory:true});assert.deepEqual(result.transactionFeatures,{temp:false,listening:false,prepared:false,advisory:false});assert.equal(result.clientCount,12);assert.ok(result.backendCount>=1&&result.backendCount<=2);}
 if(['12.05.07','12.05.08'].includes(id)){assert.equal(result.checksumParity,true);assert.equal(result.ownerParity,true);assert.equal(result.extensionParity,true);assert.equal(result.extensionProvisionedSeparately,true);assert.match(result.restoredContentSha256,/^[a-f0-9]{64}$/);assert.equal(result.corruptionRejected,true);}
 return result;
}
function execute(id,c,out){
 const env=connectionEnvironment(process.env.PG_TEST_URL,process.env.ACADEMY_ISOLATED_PG);
 const target=connectionEnvironment(process.env.PG_RESTORE_TEST_URL,process.env.ACADEMY_ISOLATED_PG);
 assert.equal(env.PGDATABASE,'academy_test_exact');assert.equal(target.PGDATABASE,'academy_test_restore');
 const cmd=(program,args,input,connection=env,expected=0)=>{
  const r=spawnSync(program,args,{env:connection,input,encoding:'utf8',timeout:60000,maxBuffer:8*1024*1024,windowsHide:true});
  assert.ok(!r.error&&!r.signal);assert.equal(r.status,expected,program+' exited '+r.status+' '+(r.stderr??'').slice(-700));return r;
 };
 const args=['-X','--no-password','-q','-A','-t','-v','ON_ERROR_STOP=1','-v','VERBOSITY=verbose'];
 const sql=(s,connection=env)=>cmd('psql',args,s+'\n',connection).stdout.trim();
 const deny=(s,connection=env)=>{const r=cmd('psql',args,s+'\n',connection,3);assert.match(r.stderr,/ERROR:\s+42501:/);return '42501';};
 const version=sql('SHOW server_version');assert.match(version,/^17\./);
 const guard=JSON.parse(sql("SELECT json_build_object('local',inet_server_addr()=inet '127.0.0.1','safe',NOT rolsuper AND NOT rolcreatedb AND NOT rolcreaterole AND NOT rolreplication AND NOT rolbypassrls) FROM pg_roles WHERE rolname=current_user"));
 assert.deepEqual(guard,{local:true,safe:true});
 const settings=sql("SELECT json_object_agg(name,setting) FROM pg_settings WHERE name IN ('work_mem','shared_buffers','max_connections','effective_cache_size','random_page_cost')");
 const result={instructorPassed:true,starterDeficiencyObserved:true,publicationApproved:false,version,settings:JSON.parse(settings)};
 if(c.topic.qualificationKind==='sql-contract'){Object.assign(result,runSqlPair({id,fixture:c.fixture,starter:c.red,solution:c.green,acceptance:c.contract}));result.starterDeficiencyObserved=true;return result;}
 if(id==='12.04.01'){
  const red=sql(c.fixture+'\n'+c.red);assert.match(red,/rows=/);assert.doesNotMatch(red,/actual time=/);
  const plans=[];for(let i=0;i<3;i++){const p=JSON.parse(sql(c.fixture+'\n'+c.green));const n=p[0].Plan;assert.equal(n['Actual Rows'],5);assert.ok(Number.isFinite(p[0]['Execution Time']));assert.ok(Number.isFinite(n['Local Hit Blocks']));plans.push(p);}
  return {...result,estimatedOnly:true,plans,dataset:8,latency:latencySummary(plans.map(p=>p[0]['Execution Time']))};
 }
 if(id==='12.04.05'){
  const red=sql(c.fixture+'\n'+c.red).split('\n'),green=sql(c.fixture+'\n'+c.green).split('\n');
  assert.equal(red.length,9);assert.equal(green.length,7);assert.ok(green.every(x=>!x.includes('Secret')));
  sql("CREATE TABLE perf_projects(id int PRIMARY KEY,tenant_id text,name text);CREATE TABLE perf_tasks(id int PRIMARY KEY,tenant_id text,project_id int,title text);INSERT INTO perf_projects SELECT i,'alpha','p'||i FROM generate_series(1,100) i;INSERT INTO perf_tasks SELECT i*10+j,'alpha',i,'t'||j FROM generate_series(1,100) i CROSS JOIN generate_series(1,2) j;INSERT INTO perf_tasks VALUES(9999,'beta',1,'private');");
  const scenarios=[];
  for(const parents of [1,10,100]){
   let calls=0;const query=s=>{calls++;return sql(s);};
   const start=performance.now(),p=query('SELECT id FROM perf_projects WHERE id<='+parents+' ORDER BY id').split('\n'),many=[];
   for(const i of p)many.push(...query("SELECT p.id,p.name,t.id,t.title FROM perf_projects p JOIN perf_tasks t ON t.project_id=p.id AND t.tenant_id=p.tenant_id WHERE p.id="+i+" AND p.tenant_id='alpha' ORDER BY t.id").split('\n'));
   const redMs=performance.now()-start,redCalls=calls;calls=0;const startGreen=performance.now();
   const joined=query(c.green.replace("WHERE p.tenant_id='alpha'","WHERE p.tenant_id='alpha' AND p.id<="+parents)).split('\n');assert.deepEqual(joined,many);assert.equal(joined.length,parents*2);
   scenarios.push({parents,redCalls,greenCalls:calls,rows:joined.length,redMs,greenMs:performance.now()-startGreen,resultBytes:Buffer.byteLength(joined.join('\n')),latencyScope:'includes local psql subprocess startup; not production network latency'});
  }
  return {...result,scenarios};
 }
 if(id==='12.04.07'){
  sql("CREATE TABLE perf_tasks(id int PRIMARY KEY,title text) WITH (autovacuum_enabled=false);INSERT INTO perf_tasks SELECT i,repeat('x',80) FROM generate_series(1,20000) i;UPDATE perf_tasks SET title=title||'changed' WHERE id<=1000;DELETE FROM perf_tasks WHERE id<=500;");
  const stats=()=>JSON.parse(sql("SELECT row_to_json(s) FROM (SELECT n_live_tup,n_dead_tup,last_vacuum,last_analyze FROM pg_stat_user_tables WHERE relname='perf_tasks') s"));
  sql(c.red);const before=stats();assert.equal(before.last_vacuum,null);assert.ok(before.last_analyze);
  const start=performance.now();sql(c.green);const vacuumMs=performance.now()-start,after=stats();assert.ok(after.last_vacuum);
  assert.equal(Number(sql('SELECT count(*) FROM perf_tasks')),19500);
  return {...result,before,after,vacuumMs,remaining:19500,vacuumObserved:true,statisticsMayLag:true};
 }
 if(id==='12.04.08'){
  sql("CREATE TABLE perf_tasks(id int PRIMARY KEY,tenant_id text,status text,created_at timestamptz,title text);INSERT INTO perf_tasks SELECT i,CASE WHEN i%100=0 THEN 'alpha' ELSE 'beta' END,'todo',timestamp '2026-01-01'+i*interval '1 second',repeat('x',80) FROM generate_series(1,20000) i;ANALYZE perf_tasks;");
  const query=c.red.replace(/^EXPLAIN \(ANALYZE,BUFFERS\)\s*/,'');assert.ok(query.startsWith('SELECT'));
  const original=sql(query),beforeSize=Number(sql("SELECT pg_indexes_size('perf_tasks')"));assert.equal(original.split('\n').length,4);
  const measured=()=>Array.from({length:20},()=>{const p=JSON.parse(sql('EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) '+query));assert.equal(p[0].Plan['Actual Rows'],4);return p;});
  assert.match(sql(c.red),/actual time=/);const before=measured();assert.match(sql(c.green),/actual time=/);
  sql('ANALYZE perf_tasks');assert.equal(sql(query),original);const after=measured(),afterSize=Number(sql("SELECT pg_indexes_size('perf_tasks')"));assert.ok(afterSize>beforeSize);
  return {...result,dataset:20000,before,after,baseline:latencySummary(before.map(p=>p[0]['Execution Time'])),indexed:latencySummary(after.map(p=>p[0]['Execution Time'])),beforeSize,afterSize,resultParity:true,performanceWinAsserted:false};
 }
 if(id==='12.05.05'){
  assert.equal(sql(c.red),'academy_runtime');assert.equal(sql(c.green),'academy_runtime|f|f|f|t');
  sql('INSERT INTO app_fixture.tasks VALUES(1)');assert.equal(sql('SELECT id FROM app_fixture.tasks'),'1');
  return {...result,createRoleSqlstate:deny('CREATE ROLE forbidden_fixture'),privateSchemaSqlstate:deny('SELECT * FROM private_fixture.secret'),appReadWrite:true};
 }
 if(id==='12.05.06'){
  const cap=Number(sql(c.red)),[max,reserved,observed]=sql(c.green).split('|').map(Number);assert.equal(cap,max);assert.ok(max>reserved&&observed>0);
  // A dedicated separate pooler test is required; never claim pooler evidence from a settings SELECT.
  const pooled=JSON.parse(readFileSync(join(out,'pooler-observations.json'),'utf8'));
  assert.equal(pooled.actualPoolerTested,true);assert.equal(pooled.transactionModeTempTableLost,true);assert.equal(pooled.sessionModeTempTableRetained,true);
  return {...result,max,reserved,observed,...pooled};
 }
 assert.ok(['12.05.07','12.05.08'].includes(id));
 // The original excerpts use temporary tables. Rebuild their shape as persistent tables for real backup.
 const persistent=c.fixture.replaceAll('CREATE TEMP TABLE','CREATE TABLE');
 sql('CREATE SCHEMA recovery_fixture; SET search_path=recovery_fixture; '+persistent);
 const red=sql('SET search_path=recovery_fixture; '+c.red),green=sql('SET search_path=recovery_fixture; '+c.green);
 assert.notEqual(red,green);assert.match(green,/\d+\|[a-f0-9]{32}$/);
 // A schema-only archive does not carry the extension dependency reliably.
 // Provision the exact dependency separately in both disposable databases.
 const ext=e=>sql("SELECT extversion FROM pg_extension WHERE extname='pgcrypto'",e);
 assert.equal(ext(env),'');assert.equal(ext(target),'');
 for(const e of [env,target])sql('CREATE SCHEMA extension_fixture; CREATE EXTENSION pgcrypto WITH SCHEMA extension_fixture',e);
 assert.ok(ext(env));assert.equal(ext(target),ext(env));
 const content=e=>sql("SELECT encode(extension_fixture.digest(string_agg(id::text||':'||state,'|' ORDER BY id),'sha256'),'hex') FROM recovery_fixture.ops_tasks",e);
 const expectedDigest=content(env);assert.match(expectedDigest,/^[a-f0-9]{64}$/);
 const archive=join(process.env.ACADEMY_EXACT_DIR,'recovery.dump'),start=performance.now();
 cmd('pg_dump',['--no-password','--format=custom','--schema=recovery_fixture','--file='+archive]);const dumpMs=performance.now()-start;
 assert.ok(statSync(archive).size<=8*1024*1024);const bytes=readFileSync(archive),digest=hash(bytes);assert.equal(bytes.subarray(0,5).toString(),'PGDMP');
 const damaged=Buffer.from(bytes);damaged[damaged.length-1]^=1;assert.notEqual(hash(damaged),digest);
 const damagedPath=join(process.env.ACADEMY_EXACT_DIR,'damaged.dump');writeFileSync(damagedPath,damaged,{flag:'wx',mode:0o600});
 assert.equal(archiveDigest(bytes),digest);let restoreCalls=0;
 const restore=path=>{restoreCalls++;return cmd('pg_restore',['--no-password','--exit-on-error','--single-transaction','--dbname='+target.PGDATABASE,path],undefined,target);};
 assert.throws(()=>restoreVerifiedArchive(damagedPath,digest,restore),/Archive checksum mismatch/);assert.equal(restoreCalls,0);
 assert.equal(sql("SELECT to_regclass('recovery_fixture.ops_tasks') IS NULL",target),'t');
 const restoreStart=performance.now();restoreVerifiedArchive(archive,digest,restore);const restoreMs=performance.now()-restoreStart;assert.equal(restoreCalls,1);
 assert.equal(sql('SET search_path=recovery_fixture; '+c.green,target),green);
 const owner=e=>sql("SELECT tableowner FROM pg_tables WHERE schemaname='recovery_fixture' AND tablename='ops_tasks'",e);
 assert.equal(owner(env),'academy_runtime');assert.equal(owner(target),owner(env));
 const extension=e=>sql("SELECT extversion FROM pg_extension WHERE extname='pgcrypto'",e);
 assert.ok(extension(env));assert.equal(extension(target),extension(env));assert.equal(content(target),expectedDigest);
 return {...result,archiveSha256:digest,checksumParity:true,ownerParity:true,extensionParity:true,extensionProvisionedSeparately:true,restoredContentSha256:expectedDigest,corruptionRejected:true,checksumEnforcedBeforeRestore:true,damagedRestoreCalls:0,validRestoreCalls:restoreCalls,dumpMs,restoreMs};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [id,out,...extra]=process.argv.slice(2);assert.ok(out&&!extra.length&&(process.env.GITHUB_ACTIONS==='true'||(process.env.ACADEMY_EXACT_LOCAL==='YES'&&/^12\.04\.0[1-8]$/.test(id))));
 const commit=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();assert.equal(commit,process.env.GITHUB_SHA);
 const contract=loadContract(id),result=validateObservation(id,execute(id,contract,out));
 const bindings=[...contract.bindings,...['scripts/persistence-exact-runtime.mjs','scripts/qualify-persistence-exact.sh','scripts/persistence-sql-runner.mjs','scripts/pg-performance-evidence.mjs','scripts/persistence-pooler-fixture.mjs','examples/p5-distributed-runtime/package-lock.json','.github/workflows/persistence-exact-wave.yml'].map(path=>({path,sha256:hash(read(path))}))];
 const receipt={schemaVersion:1,commit,id,bindings,engine:readFileSync(join(out,'engine.txt'),'utf8').trim(),result,scope:'exact-excerpt-and-disposable-acceptance-candidate',humanReview:false,publicationApproved:false};
 writeFileSync(join(out,'receipt.json'),JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});
 console.log(JSON.stringify({id,publicationApproved:false,instructorPassed:true,starterDeficiencyObserved:true}));
}
