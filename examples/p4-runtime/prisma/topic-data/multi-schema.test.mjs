import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {Client} from 'pg';
import {pgConfig,preflightPg} from '../../guard.mjs';
const root=new URL('../../../../',import.meta.url),prefix=fileURLToPath(new URL('../',import.meta.url));
const read=p=>readFileSync(new URL(p,root),'utf8').replaceAll('\r\n','\n');
const id='13.03.05',base='drafts/p4/labs/prisma-multi-schema-boundaries/';
const red=read(base+'starter.prisma'),green=read(base+'solution.prisma'),article=read('drafts/p4/lessons/'+id+'.mdx'),acceptance=read(base+'acceptance.md');
const fence=String.fromCharCode(96).repeat(3);
assert.deepEqual([...article.matchAll(new RegExp(fence+'prisma\\n([\\s\\S]*?)\\n'+fence,'g'))].map(m=>m[1].trim()),[red.trim(),green.trim()]);
const sourceDigest=createHash('sha256').update(JSON.stringify([article,red,green,acceptance])).digest('hex');
test('exact Prisma schema push and least privilege denial',{timeout:180000},async()=>{
 assert.equal(process.env.GITHUB_ACTIONS,'true');
 const url=pgConfig(),learner=pgConfig({...process.env,ACADEMY_PRISMA_URL:process.env.ACADEMY_MULTI_LEARNER_URL});
 const u=new URL(url),l=new URL(learner);assert.equal(u.host,l.host);assert.equal(u.username,'academy_prisma_owner');assert.equal(l.username,'academy_prisma_learner');
 const db=new Client({connectionString:url}),api=new Client({connectionString:learner});
 const dir=mkdtempSync(join(tmpdir(),'academy-prisma-schema-')),file=join(dir,'schema.prisma');
 await db.connect();
 try{
  await preflightPg(db);
  assert.deepEqual((await db.query("SELECT tablename FROM pg_tables WHERE schemaname IN ('public','app','audit')")).rows,[],'Fresh database required');
  function push(source){
   writeFileSync(file,source);
   const result=spawnSync(process.execPath,['node_modules/prisma/build/index.js','db','push','--config','topic-data/prisma.config.ts','--schema',file],{cwd:prefix,env:process.env,encoding:'utf8',timeout:60000});
   assert.equal(result.status,0,'Prisma db push failed; inspect isolated CLI status');
  }
  push(red);
  assert.equal((await db.query("SELECT to_regclass('public.\"AuditEvent\"') IS NOT NULL AS present")).rows[0].present,true,'Starter must create public audit table');
  await db.query('DROP TABLE public."AuditEvent"');
  push(green);
  assert.deepEqual((await db.query("SELECT schemaname,tablename FROM pg_tables WHERE schemaname IN ('app','audit') ORDER BY schemaname,tablename")).rows,[{schemaname:'app',tablename:'Task'},{schemaname:'audit',tablename:'AuditEvent'}]);
  await db.query("INSERT INTO audit.\"AuditEvent\" (action) VALUES ('synthetic'); INSERT INTO app.\"Task\" (title) VALUES ('synthetic')");
  await db.query('REVOKE ALL ON SCHEMA audit FROM PUBLIC; GRANT USAGE ON SCHEMA app TO academy_prisma_learner; GRANT SELECT ON app."Task" TO academy_prisma_learner');
  await api.connect();await preflightPg(api);
  assert.equal((await api.query('SELECT title FROM app."Task"')).rows[0].title,'synthetic');
  await assert.rejects(api.query('SELECT action FROM audit."AuditEvent"'),e=>e.code==='42501');
  assert.equal((await db.query('SELECT count(*)::int AS n FROM audit."AuditEvent"')).rows[0].n,1);
  console.log('ADVANCED_TOPIC '+JSON.stringify({id,sourceDigest,checks:['exact schema push','physical catalog','public API role denied','owner read allowed'],remaining:['reviewed migration history for multi-schema','generated client and dedicated audit role'],publicationApproved:false}));
 }finally{await Promise.allSettled([db.end(),api.end()]);rmSync(dir,{recursive:true,force:true});}
});
