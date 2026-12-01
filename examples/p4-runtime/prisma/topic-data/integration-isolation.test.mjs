import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {randomBytes} from 'node:crypto';
import {Client} from 'pg';
import {PrismaClient} from '../generated/topic-data/client.ts';
import {PrismaPg} from '@prisma/adapter-pg';
import {pgConfig,preflightPg} from '../../guard.mjs';
import {pair,execute,receipt} from './setup-pair.mjs';
const url=pgConfig(),pre=new Client({connectionString:url});await pre.connect();try{await preflightPg(pre);assert.equal(new URL(url).username,'academy_prisma_learner');}finally{await pre.end();}
const prisma=new PrismaClient({adapter:new PrismaPg({connectionString:url})});
test.after(()=>prisma.$disconnect());
await prisma.owner.createMany({data:[{id:1,displayName:'A',passwordHash:'synthetic',internalRole:'internal'},{id:2,displayName:'B',passwordHash:'synthetic',internalRole:'internal'}]});
await prisma.task.createMany({data:[{id:1,tenantId:'alpha',title:'own',projectId:1,ownerId:1},{id:2,tenantId:'beta',title:'foreign',projectId:2,ownerId:2},{id:3,tenantId:'alpha',title:'restricted project',projectId:3,ownerId:1}]});
await prisma.membership.createMany({data:[{tenantId:'alpha',userId:'a'},{tenantId:'beta',userId:'b'}]});
const alpha={tenantId:'alpha',userId:'a'},beta={tenantId:'beta',userId:'b'};
const list=async actor=>{if(!actor?.tenantId||!actor?.userId)return [];const member=await prisma.membership.findUnique({where:{tenantId_userId:actor}});return member?prisma.task.findMany({where:{tenantId:actor.tenantId},select:{id:true,title:true,tenantId:true},orderBy:{id:'asc'}}):[];};
test('13.04.05 controller trust boundary with real HTTP and Prisma',async()=>{
 const p=pair('13.04.05','nestjs-trusted-actor-boundary','ts');
 // Excerpt's decorators are bound by a real NestJS app in a separate existing suite;
 // here execute its method body with an independent synthetic HTTP identity adapter.
 const method=source=>source.replace(/^@.*$/gm,'').replace(/@Query\("tenantId"\)\s*/g,'').replace(/@Req\(\)\s*/g,'');
 class UnauthorizedException extends Error{}
 const red=await execute('class Controller { '+method(p.red)+' }',{UnauthorizedException},'return new Controller();');
 const green=await execute('class Controller { '+method(p.green)+' }',{UnauthorizedException},'return new Controller();');
 red.prisma=prisma;green.tasksService={listForActor:list};
 const tokens=new Map([[randomBytes(24).toString('hex'),alpha],[randomBytes(24).toString('hex'),beta]]);
 const server=createServer(async(req,res)=>{const u=new URL(req.url,'http://127.0.0.1'),actor=tokens.get(req.headers.authorization?.slice(7));try{const value=u.pathname==='/red'?await red.list(u.searchParams.get('tenantId')):await green.list({authenticatedActor:actor});res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(value));}catch(e){res.writeHead(e instanceof UnauthorizedException?401:500);res.end('{}');}});
 server.listen(0,'127.0.0.1');await once(server,'listening');
 try{const origin='http://127.0.0.1:'+server.address().port,token=[...tokens.keys()][0],req=path=>fetch(origin+path,{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(5000)});
 assert.equal((await (await req('/red?tenantId=beta')).json())[0].tenantId,'beta');
 const safe=await (await req('/green?tenantId=beta')).json();assert.equal(safe.length,2);assert.ok(safe.every(x=>x.tenantId==='alpha'));
 assert.equal((await fetch(origin+'/green',{signal:AbortSignal.timeout(5000)})).status,401);
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r));}
 receipt(p,['exact controller method bodies','real HTTP request cannot override trusted actor tenant','real Prisma scoped projection','missing actor rejected'],['actual Nest decorator and JWT guard integration; real Supabase identity']);
});
test('13.04.07 two-user isolation matrix against real Prisma',async()=>{
 const p=pair('13.04.07','two-user-isolation-matrix','ts');
 const get=async(actor,id)=>({status:(await list(actor)).some(t=>t.id===id)?200:404});
 const expect=x=>({toBeGreaterThan:y=>assert.ok(x>y),toBe:y=>assert.equal(x,y)});
 const ctx={apiAsAlpha:{listTasks:()=>list(alpha),getTask:id=>get(alpha,id)},betaTaskId:2,alphaTenantId:'alpha',alphaActor:alpha,privilegedTestApi:{getTaskAs:get},expect};
 await execute(p.red,ctx);await execute(p.green,ctx);
 assert.equal((await get(beta,1)).status,404);assert.equal((await get(beta,2)).status,200);
 await prisma.membership.delete({where:{tenantId_userId:alpha}});assert.equal((await get(alpha,1)).status,404);
 await prisma.membership.create({data:alpha});
 receipt(p,['exact red incomplete matrix','exact green foreign ID and privileged-path denial','real two-user reverse control','membership revocation'],['actual HTTP and JWT transport integration']);
});
test('14.03.04 scoped real Prisma query versus unscoped database read',async()=>{
 const p=pair('14.03.04','prisma-privileged-rls-risk','ts');
 const ctx={prisma,verifiedActor:alpha,authorizeProjectsForActor:async actor=>actor.tenantId==='alpha'?[1]:[2]};
 assert.equal((await execute(p.red,ctx)).length,3);
 assert.deepEqual(await execute(p.green,ctx),[{id:1,title:'own',projectId:1}]);
 assert.deepEqual(await execute(p.green,{...ctx,verifiedActor:beta}),[{id:2,title:'foreign',projectId:2}]);
 await assert.rejects(execute(p.green,{...ctx,verifiedActor:{}}),/Unauthenticated/);
 assert.deepEqual(await execute(p.green,{...ctx,authorizeProjectsForActor:async()=>[]}),[]);
 receipt(p,['real unscoped Prisma read','tenant plus project restrictions','both identities','empty authorization and missing identity denied'],['actual BYPASSRLS role contrast and verified upstream actor']);
});
