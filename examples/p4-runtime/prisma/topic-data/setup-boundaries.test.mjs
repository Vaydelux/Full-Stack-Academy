import test from 'node:test';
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
 receipt(p,['red unscoped read','green both tenant projections','missing context before query'],['real HTTP actor and browser credential boundary']);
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
