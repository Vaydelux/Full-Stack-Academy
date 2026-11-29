/** Exact SQL lesson checks against the fresh local Supabase PostgreSQL stack.
 * Transaction-local role/claim simulation; API/JWT verification is a separate suite. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root=new URL('../../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8').replaceAll('\r\n','\n');
const topics={'13.04.03':'exposed-schema-rls-separation','14.01.05':'exposed-schema-rls','14.03.01':'deny-by-default-rls','14.03.02':'auth-uid-and-role-scope','14.03.03':'rls-denial-tests','14.03.07':'membership-tenant-isolation','14.03.08':'cross-tenant-read-bug-hunt'};
function pair(id){
 const base='drafts/p4/labs/'+topics[id]+'/',article=read('drafts/p4/lessons/'+id+'.mdx'),red=read(base+'starter.sql'),green=read(base+'solution.sql'),acceptance=read(base+'acceptance.md');
 const f=String.fromCharCode(96).repeat(3);
 assert.deepEqual([...article.matchAll(new RegExp(f+'sql\\n([\\s\\S]*?)\\n'+f,'g'))].map(m=>m[1].trim()),[red.trim(),green.trim()]);
 return {red,green,sourceDigest:createHash('sha256').update(JSON.stringify([article,red,green,acceptance])).digest('hex')};
}
const A='11111111-1111-4111-8111-111111111111',B='22222222-2222-4222-8222-222222222222';
async function setup(db){
 await db.query('CREATE TABLE public.academy_lab_tasks (id integer PRIMARY KEY, owner_id uuid NOT NULL, tenant_id text NOT NULL); CREATE TABLE public.academy_lab_memberships (user_id uuid NOT NULL, tenant_id text NOT NULL); GRANT SELECT ON public.academy_lab_tasks,public.academy_lab_memberships TO authenticated');
 await db.query('INSERT INTO public.academy_lab_tasks VALUES (1,$1,$2),(2,$3,$4)',[A,'alpha',B,'beta']);
 await db.query('INSERT INTO public.academy_lab_memberships VALUES ($1,$2),($3,$4)',[A,'alpha',B,'beta']);
}
async function asUser(db,id,table){
 assert.ok(['academy_lab_tasks','academy_project_notes','lesson_notes'].includes(table));
 await db.query('SET LOCAL ROLE authenticated');
 try{
  await db.query("SELECT set_config('request.jwt.claim.sub',$1,true),set_config('request.jwt.claims',$2,true)",[id,JSON.stringify({sub:id,role:'authenticated'})]);
  return (await db.query('SELECT id::int AS id FROM public.'+table+' ORDER BY id')).rows.map(r=>r.id);
 }finally{await db.query('RESET ROLE');}
}
async function rollback(db,fn){await db.query('BEGIN');try{return await fn();}finally{await db.query('ROLLBACK');}}
export async function qualifyExactRls(db){
 assert.equal(process.env.ACADEMY_DISPOSABLE_SUPABASE_RUNNER,'YES');
 assert.equal(process.env.GITHUB_ACTIONS,'true');
 const identity=(await db.query("SELECT current_database() AS db,current_user AS role,inet_server_addr()::text AS address")).rows[0];
 assert.equal(identity.db,'postgres');assert.equal(identity.role,'postgres');assert.ok(['127.0.0.1','172.17.0.2'].includes(identity.address)||/^172\.(1[6-9]|2[0-9]|3[01])\./.test(identity.address),'Local container required');
 for(const id of Object.keys(topics).filter(x=>x!=='14.03.03')){
  const p=pair(id),table=id==='13.04.03'?'academy_project_notes':id==='14.01.05'?'lesson_notes':'academy_lab_tasks';
  for(const side of ['red','green'])await rollback(db,async()=>{
   if(table==='academy_lab_tasks')await setup(db);
   await db.query(p[side]);
   if(table==='academy_project_notes'){
    if(side==='red')await db.query("INSERT INTO public.academy_project_notes (tenant_id,body) VALUES ('alpha','a'),('beta','b')");
    else await db.query("INSERT INTO public.academy_project_notes (tenant_id,owner_id,body) VALUES ('alpha',$1,'a'),('beta',$2,'b')",[A,B]);
   }else if(table==='lesson_notes')await db.query("INSERT INTO public.lesson_notes (owner_id,body) VALUES ($1,'a'),($2,'b')",[A,B]);
   assert.deepEqual(await asUser(db,A,table),side==='red'?[1,2]:[1],id+' alpha '+side);
   assert.deepEqual(await asUser(db,B,table),side==='red'?[1,2]:[2],id+' beta '+side);
  });
  console.log('RLS_TOPIC '+JSON.stringify({id,sourceDigest:p.sourceDigest,checks:['exact red cross-user visibility','green alpha own only','green beta own only','transaction rollback'],scope:'actual PostgreSQL role/claim simulation',publicationApproved:false}));
 }
 // The retained .03 snippets own BEGIN/ROLLBACK; create isolated fixture then
 // remove only these exact newly created tables on exit.
 const p=pair('14.03.03');
 await setup(db);
 try{
  await db.query('ALTER TABLE public.academy_lab_tasks ENABLE ROW LEVEL SECURITY; CREATE POLICY academy_test_open ON public.academy_lab_tasks FOR SELECT TO authenticated USING (true)');
  await db.query(p.red);
  try{await assert.rejects(db.query(p.green),/14.03.03 RLS allow\/deny matrix failed/);}finally{await db.query('ROLLBACK');}
  await db.query('DROP POLICY academy_test_open ON public.academy_lab_tasks; CREATE POLICY academy_test_owner ON public.academy_lab_tasks FOR SELECT TO authenticated USING (owner_id=(SELECT auth.uid()))');
  await db.query(p.green);
  console.log('RLS_TOPIC '+JSON.stringify({id:'14.03.03',sourceDigest:p.sourceDigest,checks:['red succeeds despite leak','green assertion rejects open policy','green succeeds on owner policy'],scope:'actual PostgreSQL role/claim simulation',publicationApproved:false}));
 }finally{await db.query('ROLLBACK');await db.query('DROP TABLE public.academy_lab_tasks,public.academy_lab_memberships');}
}
