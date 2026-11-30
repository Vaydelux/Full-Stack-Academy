/** Exact source-bound supplemental Prisma CLI experiments. No production credentials. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,readdirSync,mkdtempSync,rmSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {Client} from 'pg';
import {PrismaPg} from '@prisma/adapter-pg';
import {pgConfig,preflightPg} from '../../guard.mjs';
import {pair} from './setup-pair.mjs';
const [mode,...extra]=process.argv.slice(2);assert.ok(['history','drift','multi'].includes(mode)&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');
const prefix=fileURLToPath(new URL('../',import.meta.url)),dev=pgConfig(),base=new URL(dev);assert.equal(base.username,'academy_prisma_owner');
function target(name){const u=new URL(dev);assert.ok(['academy_test_prisma_shadow','academy_test_prisma_deploy','academy_test_prisma_replay'].includes(name));u.pathname='/'+name;return u.href;}
const shadow=target('academy_test_prisma_shadow'),deploy=target('academy_test_prisma_deploy'),replay=target('academy_test_prisma_replay');
mkdirSync(join(prefix,'generated'),{recursive:true});
const dir=mkdtempSync(join(prefix,'generated','.academy-advanced-')),schema=join(dir,'schema.prisma'),config=join(dir,'prisma.config.ts'),history=join(dir,'migrations');mkdirSync(history);
const hash=b=>createHash('sha256').update(b).digest('hex');
const generator='generator client {\n provider = "prisma-client"\n output = "./generated"\n moduleFormat = "esm"\n importFileExtension = "ts"\n}\n';
function cli(url,args){assert.ok([dev,deploy,replay].includes(url));writeFileSync(config,'import {defineConfig} from "prisma/config";\nexport default defineConfig({schema:"schema.prisma",migrations:{path:"migrations"},datasource:{url:'+JSON.stringify(url)+',shadowDatabaseUrl:'+JSON.stringify(shadow)+'}});\n',{mode:0o600});
 const r=spawnSync(process.execPath,[join(prefix,'node_modules/prisma/build/index.js'),...args,'--config',config],{cwd:dir,encoding:'utf8',timeout:120000,env:{...process.env,CI:'true'}});assert.ok(!r.error&&!r.signal);assert.equal(r.status,0,'CLI failed '+args.join(' '));return r.stdout;
}
async function withDb(url,fn){const db=new Client({connectionString:url,statement_timeout:10000});await db.connect();try{const row=(await db.query("SELECT current_database() AS name,current_user AS role,(inet_server_addr() <<= inet '127.0.0.0/8') AS local,(SELECT NOT rolsuper AND NOT rolbypassrls AND NOT rolcreatedb AND NOT rolcreaterole FROM pg_roles WHERE rolname=current_user) AS safe")).rows[0];assert.equal(row.name,new URL(url).pathname.slice(1));assert.equal(row.role,new URL(url).username);assert.equal(row.local,true);assert.equal(row.safe,true);return await fn(db);}finally{await db.end();}}
const files=()=>readdirSync(history,{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name).sort();
const sql=n=>readFileSync(join(history,n,'migration.sql'),'utf8');
async function catalog(url){return withDb(url,async db=>(await db.query("SELECT column_name,data_type,is_nullable,column_default FROM information_schema.columns WHERE table_schema='public' AND table_name='Task' ORDER BY ordinal_position")).rows);}
async function historyRows(url){return withDb(url,async db=>(await db.query('SELECT migration_name,checksum,finished_at IS NOT NULL AS finished FROM "_prisma_migrations" ORDER BY migration_name')).rows);}
function receipt(p,checks,details,remaining){console.log('ADVANCED_PROJECT '+JSON.stringify({id:p.id,sourceDigest:p.sourceDigest,checks,details,remaining,fullAcceptanceApproved:false,publicationApproved:false,commit:process.env.GITHUB_SHA}));}
try{
 await withDb(dev,preflightPg);for(const u of [dev,deploy,replay,shadow])await withDb(u,async db=>assert.deepEqual((await db.query("SELECT tablename FROM pg_tables WHERE schemaname='public'")).rows,[]));
 if(mode==='multi'){
  const p=pair('13.03.05','prisma-multi-schema-boundaries','prisma');writeFileSync(schema,generator+p.green);
  cli(dev,['migrate','dev','--name','multi_schema']);const f=files();assert.equal(f.length,1);assert.match(sql(f[0]),/CREATE SCHEMA.*"audit"/);assert.match(sql(f[0]),/CREATE TABLE "app"\."Task"/);assert.match(sql(f[0]),/CREATE TABLE "audit"\."AuditEvent"/);
  cli(dev,['generate']);cli(deploy,['migrate','deploy']);assert.deepEqual(await historyRows(deploy),await historyRows(dev));
  const {PrismaClient}=await import(pathToFileURL(join(dir,'generated','client.ts')).href);
  const learner=pgConfig({...process.env,ACADEMY_PRISMA_URL:process.env.ACADEMY_MULTI_LEARNER_URL}),audit=pgConfig({...process.env,ACADEMY_PRISMA_URL:process.env.ACADEMY_MULTI_AUDIT_URL});
  assert.equal(new URL(learner).username,'academy_prisma_learner');assert.equal(new URL(audit).username,'academy_prisma_audit');assert.equal(new URL(learner).host,base.host);assert.equal(new URL(audit).host,base.host);
  await withDb(dev,async db=>{await db.query("INSERT INTO app.\"Task\"(title) VALUES ('synthetic-task'); INSERT INTO audit.\"AuditEvent\"(action) VALUES ('synthetic-audit'); REVOKE ALL ON SCHEMA audit FROM PUBLIC; REVOKE ALL ON SCHEMA app FROM PUBLIC; GRANT USAGE ON SCHEMA app TO academy_prisma_learner; GRANT SELECT ON app.\"Task\" TO academy_prisma_learner; GRANT USAGE ON SCHEMA audit TO academy_prisma_audit; GRANT SELECT ON audit.\"AuditEvent\" TO academy_prisma_audit");});
  const a=new PrismaClient({adapter:new PrismaPg({connectionString:learner})}),b=new PrismaClient({adapter:new PrismaPg({connectionString:audit})});
  try{assert.deepEqual(await a.task.findMany({select:{title:true}}),[{title:'synthetic-task'}]);assert.deepEqual(await b.auditEvent.findMany({select:{action:true}}),[{action:'synthetic-audit'}]);await assert.rejects(a.auditEvent.findMany(),e=>/denied|permission|42501/i.test(e.message));await assert.rejects(b.task.findMany(),e=>/denied|permission|42501/i.test(e.message));}finally{await Promise.all([a.$disconnect(),b.$disconnect()]);}
  receipt(p,['actual multi-schema migration and independent deployment','generated Prisma client for separate API and audit actors','reciprocal schema exposure denied'],{migrationSha256:hash(sql(f[0]))},['independent review of migration and grants; managed service deployment not exercised']);
 }else{
  const p=mode==='history'?pair('13.03.03','reviewed-migration-histories','bash'):pair('13.03.08','detect-and-resolve-schema-drift','bash');
  const initial=generator+'datasource db {\n provider = "postgresql"\n}\nmodel Task {\n id Int @id\n title String\n state String @default("open")\n}\n';writeFileSync(schema,initial);
  cli(dev,['migrate','dev','--name','initial']);cli(deploy,['migrate','deploy']);cli(replay,['migrate','deploy']);
  assert.deepEqual(await catalog(dev),await catalog(deploy));assert.deepEqual(await catalog(dev),await catalog(replay));
  if(mode==='history'){
   assert.match(p.green,/migrate dev --name add_task_state/);assert.match(p.green,/migrate status/);assert.match(p.green,/migrate deploy/);
   writeFileSync(schema,initial.replace(' state String',' priority Int @default(0)\n state String'));cli(dev,['migrate','dev','--name','add_task_state']);cli(dev,['migrate','status']);cli(dev,['generate']);
  }else{
   assert.match(p.green,/migrate dev --create-only --name reconcile_schema/);assert.match(p.green,/migrate status/);
   await withDb(deploy,db=>db.query("ALTER TABLE \"Task\" ALTER COLUMN state SET DEFAULT 'unexpected'"));assert.notDeepEqual(await catalog(deploy),await catalog(replay),'Manual drift must be observable');
   writeFileSync(schema,initial.replace('@default("open")','@default("ready")'));cli(dev,['migrate','status']);cli(dev,['migrate','dev','--create-only','--name','reconcile_schema']);const repair=sql(files().at(-1));assert.match(repair,/ALTER TABLE.*"Task"/);assert.match(repair,/SET DEFAULT 'ready'/);assert.doesNotMatch(repair,/\bDROP\s+(?:TABLE|COLUMN)\b/i);cli(dev,['migrate','deploy']);cli(dev,['generate']);
  }
  const migrations=files();assert.equal(migrations.length,2);const expected=migrations.map(m=>({migration_name:m,checksum:hash(sql(m)),finished:true}));
  for(const u of [deploy,replay]){cli(u,['migrate','deploy']);cli(u,['migrate','deploy']);assert.deepEqual(await historyRows(u),expected);assert.deepEqual(await catalog(u),await catalog(dev));}
  if(mode==='history'){await withDb(replay,async db=>{await db.query('BEGIN');try{await db.query('UPDATE "_prisma_migrations" SET checksum=$1 WHERE migration_name=$2',['0'.repeat(64),migrations[0]]);const rows=(await db.query('SELECT checksum FROM "_prisma_migrations" WHERE migration_name=$1',[migrations[0]])).rows;assert.notEqual(rows[0].checksum,expected[0].checksum);}finally{await db.query('ROLLBACK');}});assert.deepEqual(await historyRows(replay),expected);}
  receipt(p,mode==='history'?['real dev/shadow workflow','two separate fresh database replays','all migration checksums agree','altered history rejected and rolled back']:['manual catalog drift detected','create-only repair SQL inspected for destructive statements','reviewed-shape repair replayed on drifted and clean databases','catalog and migration checksum convergence'],{migrations:expected.map(x=>({name:x.migration_name,sha256:x.checksum}))},['independent human migration review and production lock/downtime assessment']);
 }
}finally{rmSync(dir,{recursive:true,force:true});}
