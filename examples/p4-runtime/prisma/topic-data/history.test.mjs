import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Client} from 'pg';
import {pgConfig,preflightPg} from '../../guard.mjs';
import {verifyHistory,checksum} from '../migration-history.mjs';
import {qualifyCatalog,migrationDigest} from '../schema-drift.mjs';
const root=new URL('../../../../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8').replaceAll('\r\n','\n');
const initial='20261125000000_initial';
const migration=readFileSync(new URL('../prisma/migrations/'+initial+'/migration.sql',import.meta.url));
const expected=[{name:initial,checksum:checksum(migration)}];
function bind(id,slug){
 const article=read('drafts/p4/lessons/'+id+'.mdx'),base='drafts/p4/labs/'+slug+'/';
 const red=read(base+'starter.sh'),green=read(base+'solution.sh'),acceptance=read(base+'acceptance.md');
 const fence=String.fromCharCode(96).repeat(3);
 assert.deepEqual([...article.matchAll(new RegExp(fence+'bash\\n([\\s\\S]*?)\\n'+fence,'g'))].map(m=>m[1].trim()),[red.trim(),green.trim()]);
 assert.ok(acceptance.startsWith('# '+id+' '));
 return createHash('sha256').update(JSON.stringify([article,red,green,acceptance])).digest('hex');
}
const db=new Client({connectionString:pgConfig(),statement_timeout:10000});
await db.connect();
try{await preflightPg(db);}catch(e){await db.end();throw e;}
test.after(()=>db.end());
test('13.03.03 real committed migration checksum and negative mutation',async()=>{
 const sourceDigest=bind('13.03.03','reviewed-migration-histories');
 const rows=async()=>(await db.query('SELECT migration_name,checksum,finished_at,rolled_back_at,applied_steps_count FROM public._prisma_migrations')).rows;
 assert.equal(verifyHistory(expected,await rows()).historyMatches,true);
 await db.query('BEGIN');
 try{
  await db.query('UPDATE public._prisma_migrations SET checksum=$1 WHERE migration_name=$2',['0'.repeat(64),initial]);
  const altered=await rows();assert.throws(()=>verifyHistory(expected,altered),/checksum mismatch/);
 }finally{await db.query('ROLLBACK');}
 assert.equal(verifyHistory(expected,await rows()).historyMatches,true);
 console.log('ADVANCED_TOPIC '+JSON.stringify({id:'13.03.03',sourceDigest,checks:['real deployed migration','checksum mutation rejected','rollback restored history'],remaining:['independent dev/shadow migration workflow','second clean database replay'],publicationApproved:false}));
});
test('13.03.08 real catalog replay and drift negative control',async()=>{
 const sourceDigest=bind('13.03.08','detect-and-resolve-schema-drift');
 const result=await qualifyCatalog(db,migration,migrationDigest(migration));
 assert.equal(result.negativeControlPassed,true);
 console.log('ADVANCED_TOPIC '+JSON.stringify({id:'13.03.08',sourceDigest,checks:['committed migration replay in fresh schema','catalog parity','altered column detected','rollback'],remaining:['reviewed repair migration in separate database','release notes'],publicationApproved:false}));
});
