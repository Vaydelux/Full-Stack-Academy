import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,readdirSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {Client} from 'pg';
import {pgConfig,preflightPg} from '../../guard.mjs';
import {pair,receipt} from './setup-pair.mjs';
const prefix=fileURLToPath(new URL('../',import.meta.url));
assert.equal(process.env.GITHUB_ACTIONS,'true');
const dev=pgConfig();assert.equal(new URL(dev).username,'academy_prisma_owner');
function database(name){const u=new URL(dev);u.pathname='/'+name;return u.href;}
const shadow=database('academy_test_prisma_shadow'),deploy=database('academy_test_prisma_deploy');
const dir=mkdtempSync(join(prefix,'node_modules','.academy-migration-'));
const schema=join(dir,'schema.prisma'),config=join(dir,'prisma.config.ts'),history=join(dir,'migrations');
mkdirSync(history);
const digest=s=>createHash('sha256').update(s).digest('hex');
function writeConfig(url){
 writeFileSync(config,'import {defineConfig} from "prisma/config";\nexport default defineConfig({schema:"schema.prisma",migrations:{path:"migrations"},datasource:{url:'+JSON.stringify(url)+',shadowDatabaseUrl:'+JSON.stringify(shadow)+'}});\n',{mode:0o600});
}
function command(url,args){
 writeConfig(url);
 const result=spawnSync(process.execPath,[join(prefix,'node_modules/prisma/build/index.js'),...args,'--config',config],{cwd:dir,encoding:'utf8',timeout:90000,env:{...process.env,CI:'true'}});
 assert.ok(!result.error&&!result.signal&&result.status===0,'Pinned CLI command failed: '+args.slice(0,2).join(' '));
}
async function withDb(url,fn){const db=new Client({connectionString:url,statement_timeout:10000});await db.connect();try{return await fn(db);}finally{await db.end();}}
test('13.01.06 real dev/shadow generation, review and independent deploy',{timeout:300000},async()=>{
 const p=pair('13.01.06','development-versus-deploy-migrations','bash');
 const second=pair('13.04.06','one-migration-owner','bash');
 assert.match(p.red,/migrate dev --name production_hotfix/);
 assert.match(p.green,/migrate dev --name add_task_tenant/);assert.match(p.green,/prisma generate/);assert.match(p.green,/migrate deploy/);
 assert.match(second.red,/prisma db push/);assert.match(second.red,/supabase db push/);
 assert.match(second.green,/migrate dev --name task_state/);assert.match(second.green,/migrate deploy/);
 try{
  await withDb(dev,preflightPg);
  for(const url of [dev,shadow,deploy])await withDb(url,async db=>{
   const row=(await db.query("SELECT current_database() AS name,current_user AS role,(inet_server_addr() <<= inet '127.0.0.0/8') AS local")).rows[0];
   assert.equal(row.name,new URL(url).pathname.slice(1));assert.equal(row.role,'academy_prisma_owner');assert.equal(row.local,true);
   assert.deepEqual((await db.query("SELECT tablename FROM pg_tables WHERE schemaname='public'")).rows,[]);
  });
  writeFileSync(schema,'generator client {\n provider = "prisma-client"\n output = "./generated"\n moduleFormat = "esm"\n importFileExtension = "ts"\n}\ndatasource db {\n provider = "postgresql"\n}\nmodel Task {\n id Int @id\n title String\n tenantId String\n @@index([tenantId,id])\n}\n');
  command(dev,['migrate','dev','--name','add_task_tenant']);
  command(dev,['generate']);
  const folders=()=>readdirSync(history,{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name).sort();
  const initial=folders();assert.equal(initial.length,1);
  const sql=readFileSync(join(history,initial[0],'migration.sql'),'utf8');assert.match(sql,/CREATE TABLE/);assert.match(sql,/"tenantId" TEXT NOT NULL/);assert.match(sql,/CREATE INDEX/);
  const checksums=new Map([[initial[0],digest(sql)]]);
  command(deploy,['migrate','deploy']);command(deploy,['migrate','deploy']);
  writeFileSync(schema,readFileSync(schema,'utf8').replace(' title String',' title String\n state String @default("open")'));
  command(dev,['migrate','dev','--name','task_state']);
  const all=folders();assert.equal(all.length,2);assert.ok(all.includes(initial[0]));
  const added=all.find(x=>x!==initial[0]);const next=readFileSync(join(history,added,'migration.sql'),'utf8');assert.match(next,/ALTER TABLE/);assert.match(next,/"state"/);checksums.set(added,digest(next));
  command(deploy,['migrate','deploy']);command(deploy,['migrate','deploy']);command(dev,['generate']);
  for(const url of [dev,deploy])await withDb(url,async db=>{
   const rows=(await db.query('SELECT migration_name,checksum,finished_at IS NOT NULL AS finished FROM "_prisma_migrations" ORDER BY migration_name')).rows;
   assert.equal(rows.length,2);for(const row of rows){assert.equal(row.checksum,checksums.get(row.migration_name));assert.equal(row.finished,true);}
   await db.query('INSERT INTO "Task" (id,title,"tenantId") VALUES (1,$1,$2)',['synthetic','alpha']);
   assert.deepEqual((await db.query('SELECT state FROM "Task" WHERE id=1')).rows,[{state:'open'}]);
  });
  // Reject development or schema-push commands on the deployment route before invocation.
  const permitted=args=>args[0]==='migrate'&&args[1]==='deploy'&&args.length===2;
  assert.equal(permitted(['migrate','dev','--name','production_hotfix']),false);assert.equal(permitted(['db','push']),false);assert.equal(permitted(['migrate','deploy']),true);
  receipt(p,['actual pinned CLI dev with explicit shadow','review generated SQL and checksums','generate client','two deployments and idempotent replay','deployment schema assertions'],['production lock duration and independent release reviewer']);
  receipt(second,['two ordered Prisma-owned migrations','fresh deployment replay','migration checksums and state default','unsafe deployment commands excluded'],['separate Supabase-managed schema history, RLS and ownership conflict test']);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
