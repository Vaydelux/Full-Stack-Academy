/** Real generated-client compile, HTTP tenant boundary and bounded pool wait. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createServer} from 'node:http';
import {performance} from 'node:perf_hooks';
import {PrismaClient} from '../generated/topic-data/client.ts';
import {PrismaPg} from '@prisma/adapter-pg';
import {Client} from 'pg';
import {pair,execute} from './setup-pair.mjs';
import {pgConfig,preflightPg} from '../../guard.mjs';
const [mode,...extra]=process.argv.slice(2);assert.ok(['repository','pool'].includes(mode)&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');
const prefix=fileURLToPath(new URL('../',import.meta.url)),root=fileURLToPath(new URL('../../../../',import.meta.url)),owner=pgConfig(),url=pgConfig({...process.env,ACADEMY_PRISMA_URL:process.env.ACADEMY_MULTI_LEARNER_URL});assert.equal(new URL(owner).host,new URL(url).host);assert.equal(new URL(url).username,'academy_prisma_learner');
const pg=new Client({connectionString:url});await pg.connect();try{await preflightPg(pg);}finally{await pg.end();}
const db=new PrismaClient({adapter:new PrismaPg({connectionString:url})});
function receipt(p,checks,details,remaining){console.log('ADVANCED_PROJECT '+JSON.stringify({id:p.id,sourceDigest:p.sourceDigest,checks,details,remaining,fullAcceptanceApproved:false,publicationApproved:false,commit:process.env.GITHUB_SHA}));}
try{
 if(mode==='repository'){
  const p=pair('13.03.07','typed-tenant-repository-contract','ts'),tempRoot=join(prefix,'generated');mkdirSync(tempRoot,{recursive:true});const dir=mkdtempSync(join(tempRoot,'.academy-typed-repo-')),file=join(dir,'repository.ts'),serverFile=join(dir,'http-contract.ts');
  try{
   writeFileSync(file,'import type { PrismaClient } from "../topic-data/client.ts";\n'+p.green+'\nexport {createTaskReader};\n');
   writeFileSync(serverFile,'import {createTaskReader} from "./repository.ts";\nimport type {PrismaClient} from "../topic-data/client.ts";\nexport async function contract(db:PrismaClient){const reader=createTaskReader(db);const result=await reader.list({verifiedTenantId:"alpha"});const title:string=result[0].title;\n// @ts-expect-error no unscoped reads\nawait reader.list();\n// @ts-expect-error no private fields\nresult[0].privateBody;\n// @ts-expect-error no raw ORM delegate\nreader.findMany();\nreturn title;}\n');
   const tsc=join(root,'node_modules','typescript','bin','tsc');execFileSync(process.execPath,[tsc,'--noEmit','--strict','--skipLibCheck','--target','ES2022','--module','ESNext','--moduleResolution','Bundler','--allowImportingTsExtensions',serverFile],{cwd:root,stdio:'inherit',timeout:120000});
   const {createTaskReader}=await import(pathToFileURL(file).href),reader=createTaskReader(db),red=await execute(p.red,{PrismaClient},'return tasksRepo;');
   await db.owner.createMany({data:[{id:1,displayName:'Alpha',passwordHash:'synthetic-only',internalRole:'private'},{id:2,displayName:'Beta',passwordHash:'synthetic-only',internalRole:'private'}]});await db.task.createMany({data:[{id:1,tenantId:'alpha',title:'own',projectId:1,ownerId:1},{id:2,tenantId:'beta',title:'foreign',projectId:1,ownerId:2}]});assert.equal((await red(db).findMany()).length,2);
   const actors=new Map([['fixture-alpha','alpha'],['fixture-beta','beta']]);let calls=0;const server=createServer(async(req,res)=>{res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json');const token=req.headers.authorization?.match(/^Bearer (.+)$/)?.[1],tenant=actors.get(token);if(!tenant){res.writeHead(401).end('{"error":"unauthorized"}');return;}try{calls++;const data=await reader.list({verifiedTenantId:tenant});res.writeHead(200).end(JSON.stringify(data));}catch{res.writeHead(500).end('{"error":"database operation failed"}');}});
   await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});try{
    const base='http://127.0.0.1:'+server.address().port;const request=(token,tenant)=>fetch(base+'/tasks?tenantId='+tenant,{headers:{...(token?{Authorization:'Bearer '+token}:{}),'x-tenant-id':tenant}});
    const a=await request('fixture-alpha','beta'),b=await request('fixture-beta','alpha');assert.equal(a.status,200);assert.equal(b.status,200);assert.equal(a.headers.get('cache-control'),'no-store');assert.deepEqual(await a.json(),[{id:1,title:'own'}]);assert.deepEqual(await b.json(),[{id:2,title:'foreign'}]);for(const token of [null,'forged']){const denied=await request(token,'alpha');assert.equal(denied.status,401);assert.deepEqual(await denied.json(),{error:'unauthorized'});}assert.equal(calls,2);
   }finally{await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});}
   receipt(p,['exact generated-client static typecheck','compile-time forbidden unscoped calls and private fields','real loopback HTTP with two synthetic verified actors','forged tenant input ignored and missing/forged actor rejected'],{typecheckPassed:true,authorizedRequests:2,deniedRequests:2},['actual identity-provider or framework guard qualification and human review']);
  }finally{rmSync(dir,{recursive:true,force:true});}
 }else{
  const p=pair('13.03.02','bounded-adapter-pool','ts');let adapterConfig;function Adapter(config){adapterConfig=config;return new PrismaPg(config);}
  const client=await execute(p.green,{PrismaPg:Adapter,PrismaClient,process:{env:{DATABASE_URL:url}}},'return prisma;');
  try{
   assert.equal(adapterConfig.max,5);assert.equal(adapterConfig.connectionTimeoutMillis,3000);
   const start=performance.now(),observed=await Promise.all(Array.from({length:20},async(_,i)=>{const began=performance.now();const row=(await client.$queryRawUnsafe("SELECT pg_backend_pid() AS pid, pg_sleep(0.2)::text AS waited"))[0];return {i,pid:row.pid,startedMs:began-start,completedMs:performance.now()-start};}));
   assert.equal(observed.length,20);const pids=new Set(observed.map(x=>x.pid));assert.equal(pids.size,5);const times=observed.map(x=>x.completedMs-x.startedMs).sort((a,b)=>a-b);assert.ok(times[19]>=times[0]+350,'Saturated pool must exhibit queued work');assert.ok(times[19]<10000,'Excessive local queue delay');
   const admin=new Client({connectionString:url});await admin.connect();try{const max=Number((await admin.query('SHOW max_connections')).rows[0].max_connections),reserve=20,replicas=3;assert.ok(adapterConfig.max*replicas+reserve<=max);receipt(p,['twenty concurrent real queries','five distinct backends at saturation','observable queueing latency distribution','fixture replica budget with reserve'],{connections:pids.size,requests:20,minMs:Math.round(times[0]),p95Ms:Math.round(times[18]),maxMs:Math.round(times[19]),replicas,reserve,serverMax:max},['production pooler and load tests; latency includes query execution and is not a direct pool checkout histogram']);}finally{await admin.end();}
  }finally{await client.$disconnect();}
 }
}finally{await db.$disconnect();}
