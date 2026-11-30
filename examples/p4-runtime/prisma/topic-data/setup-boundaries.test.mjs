import test from 'node:test';
import {createServer} from 'node:http';
import assert from 'node:assert/strict';
import {PrismaClient} from '../generated/topic-data/client.ts';
import {PrismaPg} from '@prisma/adapter-pg';
import {pgConfig,preflightPg} from '../../guard.mjs';
import {Client} from 'pg';
import {pair,receipt,execute} from './setup-pair.mjs';
const url=pgConfig(),connection=new Client({connectionString:url});
assert.equal(new URL(url).username,'academy_prisma_learner');
await connection.connect();
try{await preflightPg(connection);assert.equal((await connection.query("SELECT has_schema_privilege(current_user,'public','CREATE') AS can_create")).rows[0].can_create,false);}finally{await connection.end();}
const db=new PrismaClient({adapter:new PrismaPg({connectionString:url})});
test.after(()=>db.$disconnect());
test('13.01.04 real driver adapter and missing configuration',async()=>{
 const p=pair('13.01.04','postgres-driver-adapter','ts'),context={PrismaClient,PrismaPg,process:{env:{DATABASE_URL:url}}};
 await assert.rejects(execute(p.red,context,'return prisma;'));
 await assert.rejects(execute(p.green,{...context,process:{env:{}}},'return prisma;'),/DATABASE_URL is required/);
 const client=await execute(p.green,context,'return prisma;');
 try{assert.deepEqual(await client.$queryRawUnsafe('SELECT 1::int AS n'),[{n:1}]);}finally{await client.$disconnect();}
 receipt(p,['real generated client rejects missing adapter','missing URL rejected','real query with adapter'],['deployment and connection pool operational qualification']);
});
test('13.01.07 actual idempotent seed against compound unique key',async()=>{
 const p=pair('13.01.07','repeatable-seed-strategy','ts');
 await db.user.deleteMany();
 await execute(p.red,{prisma:db});
 await assert.rejects(execute(p.red,{prisma:db}),e=>e.code==='P2002');
 await db.user.deleteMany();
 await db.user.create({data:{tenantId:'other',email:'unrelated@example.test'}});
 await execute(p.green,{prisma:db});await execute(p.green,{prisma:db});
 assert.deepEqual(await db.user.findMany({select:{tenantId:true,email:true},orderBy:{tenantId:'asc'}}),[{tenantId:'demo',email:'learner@example.test'},{tenantId:'other',email:'unrelated@example.test'}]);
 receipt(p,['red duplicate unique failure','green repeat twice','unrelated tenant preserved'],['prisma db seed CLI and reviewed migration workflow']);
});
test('13.01.08 actual two tenant scoped query',async()=>{
 const p=pair('13.01.08','test-postgresql-connection','ts');
 await db.task.deleteMany();await db.owner.deleteMany();
 await db.owner.createMany({data:[{id:1,displayName:'A',passwordHash:'fake-secret',internalRole:'private'},{id:2,displayName:'B',passwordHash:'fake-secret',internalRole:'private'}]});
 await db.task.createMany({data:[{id:1,tenantId:'alpha',title:'own',projectId:1,ownerId:1},{id:2,tenantId:'beta',title:'foreign',projectId:2,ownerId:2}]});
 assert.equal((await execute(p.red,{prisma:db},'return rows;')).length,2);
 for(const [tenant,id,title] of [['alpha',1,'own'],['beta',2,'foreign']])assert.deepEqual(await execute(p.green,{prisma:db,verifiedTenantIdFromRequest:tenant},'return rows;'),[{id,title}]);
 let calls=0;await assert.rejects(execute(p.green,{prisma:{task:{findMany:()=>calls++}},verifiedTenantIdFromRequest:''},'return rows;'),/Missing verified tenant/);assert.equal(calls,0);
 const actors=new Map([['Bearer fixture-alpha','alpha'],['Bearer fixture-beta','beta']]);
 let queries=0;
 const counted={task:{findMany:async args=>{queries++;return db.task.findMany(args);}}};
 // A real HTTP boundary around the exact snippet; opaque fixture actors are not a JWT implementation.
 const server=createServer(async(req,res)=>{
  const actor=actors.get(req.headers.authorization);
  const send=(status,body)=>{res.writeHead(status,{'content-type':'application/json','cache-control':'no-store'});res.end(JSON.stringify(body));};
  if(!actor)return send(401,{error:'Unauthorized'});
  try{const target=new URL(req.url,'http://127.0.0.1');
   if(target.pathname!=='/tasks')return send(404,{error:'Not found'});
   if(target.searchParams.has('tenant')&&target.searchParams.get('tenant')!==actor)return send(403,{error:'Forbidden'});
   return send(200,await execute(p.green,{prisma:counted,verifiedTenantIdFromRequest:actor},'return rows;'));
  }catch{return send(500,{error:'Request failed'});}
 });
 try{
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  const base='http://127.0.0.1:'+server.address().port;
  const request=async(path,authorization,tenant)=>{const headers={};if(authorization)headers.authorization=authorization;if(tenant)headers['x-tenant-id']=tenant;const res=await fetch(base+path,{headers,signal:AbortSignal.timeout(10000)});const body=await res.json();assert.equal(res.headers.get('cache-control'),'no-store');assert.ok(!JSON.stringify(body).includes(url));return [res.status,body];};
  assert.deepEqual(await request('/tasks','Bearer fixture-alpha','beta'),[200,[{id:1,title:'own'}]]);
  assert.deepEqual(await request('/tasks','Bearer fixture-beta','alpha'),[200,[{id:2,title:'foreign'}]]);
  const before=queries;
  assert.deepEqual(await request('/tasks?tenant=beta','Bearer fixture-alpha'),[403,{error:'Forbidden'}]);
  assert.deepEqual(await request('/tasks'),[401,{error:'Unauthorized'}]);
  assert.deepEqual(await request('/tasks','Bearer forged'),[401,{error:'Unauthorized'}]);
  assert.equal(queries,before);
 }finally{if(server.listening)await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});}
 receipt(p,['red unscoped read','green both tenant projections','missing context before query','loopback HTTP tenant isolation and forged-header rejection','unauthenticated and cross-tenant requests denied before Prisma'],['real identity provider or framework guard and browser credential boundary']);
});
test('13.04.08 actual membership and document isolation with known foreign ID',async()=>{
 const p=pair('13.04.08','cross-tenant-prisma-bypass-capstone','ts');
 await db.document.deleteMany();await db.membership.deleteMany();
 await db.membership.createMany({data:[{tenantId:'alpha',userId:'a'},{tenantId:'beta',userId:'b'}]});
 await db.document.createMany({data:[{id:1,tenantId:'alpha',title:'own',privateBody:'secret-a'},{id:2,tenantId:'beta',title:'other',privateBody:'secret-b'}]});
 const red=await execute(p.red,{},'return getDocument;'),green=await execute(p.green,{},'return getDocument;');
 assert.equal((await red(db,2)).privateBody,'secret-b');
 const alpha={tenantId:'alpha',userId:'a'},beta={tenantId:'beta',userId:'b'};
 assert.deepEqual(await green(db,alpha,1),{id:1,title:'own'});assert.deepEqual(await green(db,beta,2),{id:2,title:'other'});
 assert.equal(await green(db,alpha,2),null);assert.equal(await green(db,beta,1),null);
 await assert.rejects(green(db,{...alpha,tenantId:'beta'},2),/Forbidden/);
 await db.membership.delete({where:{tenantId_userId:alpha}});
 await assert.rejects(green(db,alpha,1),/Forbidden/);
 receipt(p,['real red foreign data leak','two real scoped reads','foreign IDs denied','forged membership denied','revoked membership denied'],['verified Nest HTTP guard and real Supabase identity integration']);
});
