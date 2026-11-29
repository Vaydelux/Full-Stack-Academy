import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {PrismaClient} from '../generated/topic-data/client.ts';
import {PrismaPg} from '@prisma/adapter-pg';
import {defineConfig,env} from 'prisma/config';
import {Client} from 'pg';
import {pgConfig,preflightPg} from '../../guard.mjs';
import {pair,receipt,execute} from './setup-pair.mjs';
const url=pgConfig();
assert.equal(new URL(url).username,'academy_prisma_learner');
const pre=new Client({connectionString:url});
await pre.connect();try{await preflightPg(pre);}finally{await pre.end();}
async function query(adapter){
 const db=new PrismaClient({adapter});
 try{assert.deepEqual(await db.$queryRawUnsafe('SELECT 1::int AS n'),[{n:1}]);}finally{await db.$disconnect();}
}
test('13.01.03 generated output and real driver',async()=>{
 const p=pair('13.01.03','explicit-client-generation','ts');
 assert.match(p.green,/import \{ PrismaClient \} from "\.\.\/generated\/prisma\/client"/);
 assert.match(p.red,/from "@prisma\/client"/);
 assert.ok(readFileSync(new URL('../generated/topic-data/client.ts',import.meta.url),'utf8').includes('PrismaClient'));
 const child=spawnSync(process.execPath,['--input-type=module','-e','try { const {PrismaClient}=await import("@prisma/client"); new PrismaClient(); process.exitCode=2; } catch { process.exitCode=0; }'],{cwd:fileURLToPath(new URL('../',import.meta.url)),encoding:'utf8',timeout:10000});
 assert.equal(child.status,0,'Old package default must not work without generated output');
 await query(new PrismaPg({connectionString:url}));
 receipt(p,['pinned explicit generation output exists','old package default fails','real generated client query'],['compile exact lesson path in learner project and static type check']);
});
test('13.01.05 actual Prisma configuration API and missing env',async()=>{
 const p=pair('13.01.05','prisma-config-env','ts'),previous=process.env.DATABASE_URL;
 try{
  process.env.DATABASE_URL=url;
  const source=p.green.replace('export default ','return ');
  const cfg=await execute(source,{defineConfig,env});
  assert.equal(cfg.schema,'prisma/schema.prisma');assert.equal(cfg.migrations.path,'prisma/migrations');assert.equal(cfg.datasource.url,url);
  delete process.env.DATABASE_URL;
  await assert.rejects(execute(source,{defineConfig,env}),/DATABASE_URL/);
  assert.equal(await execute(p.red,{process:{env:{NEXT_PUBLIC_DATABASE_URL:'fake-public-secret'}}},'return databaseUrl;'),'fake-public-secret');
 }finally{if(previous===undefined)delete process.env.DATABASE_URL;else process.env.DATABASE_URL=previous;}
 receipt(p,['real Prisma defineConfig/env','missing secret fails','red public env leak'],['dotenv loading and reviewed deployment configuration']);
});
test('13.04.01 real server-side adapter composition',async()=>{
 const p=pair('13.04.01','supabase-prisma-connect-methods','ts'),calls=[];
 const Adapter=function(config){calls.push(config.max??null);return new PrismaPg(config);};
 const red=await execute(p.red,{PrismaPg:Adapter,process:{env:{NEXT_PUBLIC_DATABASE_URL:url}}},'return connection;');
 await query(red);
 await assert.rejects(execute(p.green,{PrismaPg:Adapter,process:{env:{NEXT_PUBLIC_DATABASE_URL:url}}},'return adapter;'),/Missing server DB URL/);
 const adapter=await execute(p.green,{PrismaPg:Adapter,process:{env:{DATABASE_POOL_URL:url}}},'return adapter;');
 await query(adapter);assert.deepEqual(calls,[null,5]);
 receipt(p,['real direct PostgreSQL adapter query','server-only variable required','configured maximum pool five'],['real Supabase direct/session/transaction pooler and TLS; browser bundle audit']);
});
test('13.04.02 separate direct and pooled configuration',async()=>{
 const p=pair('13.04.02','supabase-pooler-direct-separation','ts');
 const direct=url,pool=url+'?application_name=synthetic_pool_config';
 const proc={env:{DATABASE_URL:url,DATABASE_DIRECT_URL:direct,DATABASE_POOL_URL:pool}};
 assert.deepEqual(await execute(p.red,{process:proc},'return [urlForMigrations,urlForRuntime];'),[url,url]);
 assert.deepEqual(await execute(p.green,{process:proc},'return dbEndpoints;'),{migrations:direct,runtime:pool});
 await assert.rejects(execute(p.green,{process:{env:{DATABASE_DIRECT_URL:direct}}},'return dbEndpoints;'),/DATABASE_POOL_URL/);
 await query(new PrismaPg({connectionString:pool}));
 receipt(p,['exact separate endpoint configuration','missing runtime endpoint rejected','real direct Postgres query using runtime setting'],['distinct real pooler and direct endpoints; migrations on direct connection']);
});
