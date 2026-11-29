import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {Client} from 'pg';
import {pgConfig,preflightPg} from '../../guard.mjs';
import {pair,receipt} from './setup-pair.mjs';
const prefix=fileURLToPath(new URL('../',import.meta.url));
assert.equal(process.env.GITHUB_ACTIONS,'true');
const url=pgConfig(),db=new Client({connectionString:url,statement_timeout:10000});
assert.equal(new URL(url).username,'academy_prisma_owner');
const dir=mkdtempSync(join(tmpdir(),'academy-setup-')),file=join(dir,'schema.prisma');
await db.connect();
try{await preflightPg(db);assert.deepEqual((await db.query("SELECT tablename FROM pg_tables WHERE schemaname='public'")).rows,[]);}catch(e){await db.end();rmSync(dir,{recursive:true,force:true});throw e;}
test.after(async()=>{await db.end();rmSync(dir,{recursive:true,force:true});});
function push(source){
 writeFileSync(file,source);
 const r=spawnSync(process.execPath,['node_modules/prisma/build/index.js','db','push','--config','topic-data/prisma.config.ts','--schema',file],{cwd:prefix,encoding:'utf8',timeout:60000});
 assert.ok(!r.error&&!r.signal&&r.status===0,'Prisma schema push failed');
}
test('13.01.01 exact physical schema and tenant key',{timeout:120000},async()=>{
 const p=pair('13.01.01','schema-and-generator','prisma');
 push(p.red);
 assert.equal((await db.query("SELECT count(*)::int AS n FROM information_schema.columns WHERE table_schema='public' AND table_name='Task' AND column_name='tenantId'")).rows[0].n,0);
 await db.query('DROP TABLE public."Task"');
 push(p.green);
 try{
  const field=(await db.query("SELECT is_nullable FROM information_schema.columns WHERE table_schema='public' AND table_name='Task' AND column_name='tenantId'")).rows[0];
  assert.equal(field.is_nullable,'NO');
  assert.ok((await db.query("SELECT indexdef FROM pg_indexes WHERE schemaname='public' AND tablename='Task'")).rows.some(x=>x.indexdef.includes('("tenantId", id)')));
  await db.query('INSERT INTO public."Task" (id,"tenantId",title) VALUES (1,$1,$2),(2,$3,$4)',['alpha','own','beta','foreign']);
  assert.deepEqual((await db.query('SELECT id FROM public."Task" WHERE "tenantId"=$1',['alpha'])).rows,[{id:1}]);
  await assert.rejects(db.query('INSERT INTO public."Task" (id,"tenantId",title) VALUES (1,$1,$2)',['beta','duplicate']),e=>e.code==='23505');
 }finally{await db.query('DROP TABLE public."Task"');}
 receipt(p,['red missing tenant column','green non-null tenant and compound index','two tenants','global id uniqueness'],['generated client from exact schema and reviewed migration history']);
});
test('13.01.02 exact relationship and enum constraints',{timeout:120000},async()=>{
 const p=pair('13.01.02','relations-and-enums','prisma');
 const datasource='datasource db {\n provider = "postgresql"\n}\n';
 push(datasource+p.red);
 try{
  await db.query('INSERT INTO public."User" (id) VALUES (2); INSERT INTO public."Task" (id,"ownerId") VALUES (1,2)');
  assert.equal((await db.query('SELECT "ownerId" FROM public."Task"')).rows[0].ownerId,2);
 }finally{await db.query('DROP TABLE public."Task",public."User"; DROP TYPE public."TaskState"');}
 push(datasource+p.green);
 try{
  await db.query('INSERT INTO public."User" (id,"tenantId") VALUES (1,$1),(2,$2)',['alpha','beta']);
  await db.query('INSERT INTO public."Task" (id,"tenantId","ownerId") VALUES (1,$1,1)',['alpha']);
  await assert.rejects(db.query('INSERT INTO public."Task" (id,"tenantId","ownerId") VALUES (2,$1,2)',['alpha']),e=>e.code==='23503');
  await assert.rejects(db.query('UPDATE public."Task" SET state=$1 WHERE id=1',['UNKNOWN']),e=>e.code==='22P02');
  assert.deepEqual((await db.query('SELECT state FROM public."Task"')).rows,[{state:'TODO'}]);
  assert.ok((await db.query("SELECT pg_get_constraintdef(oid) AS def FROM pg_constraint WHERE conrelid='public.\"Task\"'::regclass AND contype='f'")).rows.some(r=>r.def.includes('FOREIGN KEY ("tenantId", "ownerId")')));
 }finally{await db.query('DROP TABLE public."Task",public."User"; DROP TYPE public."TaskState"');}
 receipt(p,['red id-only relation','green same-tenant insert','cross-tenant FK denied','enum invalid state denied'],['generated client and reviewed migration history']);
});
