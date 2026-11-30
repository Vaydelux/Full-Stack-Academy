/** Independent disposable learner project: actual pinned CLI, generated clients and seed commands. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,readdirSync,rmSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {Client} from 'pg';
import {pgConfig,preflightPg} from '../../guard.mjs';
import {pair} from './setup-pair.mjs';
const [mode,...rest]=process.argv.slice(2);
assert.ok(['schema','relations','generation-config','seed'].includes(mode)&&!rest.length);
assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');assert.equal(process.version,'v24.11.1');
const prefix=fileURLToPath(new URL('../',import.meta.url)),root=fileURLToPath(new URL('../../../../',import.meta.url));
const url=pgConfig();assert.equal(new URL(url).username,'academy_prisma_owner');
const shadow=new URL(url);shadow.pathname='/academy_test_prisma_shadow';
const tempRoot=join(prefix,'generated');mkdirSync(tempRoot,{recursive:true});
const dir=mkdtempSync(join(tempRoot,'.academy-setup-project-')),schema=join(dir,'prisma','schema.prisma'),config=join(dir,'prisma.config.ts'),history=join(dir,'prisma','migrations');
const cli=join(prefix,'node_modules','prisma','build','index.js'),tsc=join(root,'node_modules','typescript','bin','tsc'),sha=x=>createHash('sha256').update(x).digest('hex');
const env={...process.env,CI:'true',DATABASE_URL:url};delete env.NODE_TEST_CONTEXT;delete env.NEXT_PUBLIC_DATABASE_URL;
function command(program,args,options={}){
 const expected=options.expected??0,r=spawnSync(process.execPath,[program,...args],{cwd:dir,env:options.env??env,encoding:'utf8',timeout:120000,maxBuffer:4*1024*1024});
 assert.ok(!r.error&&!r.signal,'Child process failed to execute');
 if(expected===0&&r.status!==0){const output=(r.stdout??'')+'\n'+(r.stderr??'');const categories=['ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING','ERR_MODULE_NOT_FOUND','ERR_UNKNOWN_FILE_EXTENSION','P2002','P1001','P1012','P2021','P2022','MODULE_NOT_FOUND','SyntaxError'].filter(x=>output.includes(x));throw Error('Pinned CLI/compiler failed: '+args.slice(0,2).join(' ')+'; diagnostic categories: '+(categories.join(',')||'unclassified')+'; exit '+r.status);}
 else assert.ok(Number.isInteger(r.status)&&r.status!==0,'Expected negative CLI/compiler result');
 return r;
}
const prisma=(args,options)=>command(cli,args,options);
const configWithShadow=seed=>'import {defineConfig} from "prisma/config";\nexport default defineConfig({schema:"prisma/schema.prisma",migrations:{path:"prisma/migrations"'+(seed?',seed:'+JSON.stringify('node --experimental-transform-types seed.ts'):'')+'},datasource:{url:process.env.DATABASE_URL,shadowDatabaseUrl:'+JSON.stringify(shadow.href)+'}});\n';
const generated=join(dir,'generated','prisma','client.ts');
const datasource='datasource db {\n provider = "postgresql"\n}\n',generator='generator client {\n provider = "prisma-client"\n output = "../generated/prisma"\n moduleFormat = "esm"\n importFileExtension = "ts"\n}\n';
const db=new Client({connectionString:url,statement_timeout:10000});
const receipts=[];
function record(p,checks,details,remaining){
 receipts.push({id:p.id,sourceDigest:p.sourceDigest,checks,details,remaining,publicationApproved:false,fullAcceptanceApproved:false});
}
function migrate(name){
 prisma(['validate']);prisma(['migrate','dev','--name',name]);prisma(['generate']);
 const folders=readdirSync(history,{withFileTypes:true}).filter(e=>e.isDirectory()).map(e=>e.name);
 assert.equal(folders.length,1);const sql=readFileSync(join(history,folders[0],'migration.sql'),'utf8');
 assert.ok(sql.includes('CREATE TABLE'));return {sql,sha256:sha(sql)};
}
async function rows(sql,args=[]){return (await db.query(sql,args)).rows;}
try{
 mkdirSync(join(dir,'prisma'));mkdirSync(join(dir,'src'));
 writeFileSync(join(dir,'package.json'),JSON.stringify({name:'academy-disposable-prisma-project',private:true,type:'module'}));
 writeFileSync(config,configWithShadow(false),{mode:0o600});
 await db.connect();await preflightPg(db);
 assert.deepEqual(await rows("SELECT tablename FROM pg_tables WHERE schemaname='public'"),[]);
 const shadowClient=new Client({connectionString:shadow.href});
 await shadowClient.connect();try{const r=(await shadowClient.query("SELECT current_database() AS name,current_user AS role,(inet_server_addr() <<= inet '127.0.0.0/8') AS local")).rows[0];assert.deepEqual(r,{name:'academy_test_prisma_shadow',role:'academy_prisma_owner',local:true});}finally{await shadowClient.end();}
 if(mode==='schema'){
  const p=pair('13.01.01','schema-and-generator','prisma');writeFileSync(schema,p.green);
  const migration=migrate('tenant_task');assert.match(migration.sql,/"tenantId" TEXT NOT NULL/);assert.match(migration.sql,/CREATE INDEX.*"tenantId".*"id"/);assert.ok(existsSync(generated));
  await db.query('INSERT INTO "Task" (id,"tenantId",title) VALUES (1,$1,$2),(2,$3,$4)',['alpha','own','beta','other']);
  await assert.rejects(db.query('INSERT INTO "Task" (id,"tenantId",title) VALUES (1,$1,$2)',['beta','duplicate']),e=>e.code==='23505');
  assert.deepEqual(await rows('SELECT id,title FROM "Task" WHERE "tenantId"=$1',['alpha']),[{id:1,title:'own'}]);
  assert.deepEqual(await rows('SELECT id,title FROM "Task" WHERE "tenantId"=$1',['beta']),[{id:2,title:'other'}]);
  record(p,['actual exact schema migration','generated client output','both tenant rows and duplicate primary key rejected'],{migrationSha256:migration.sha256},['application actor authorization and independent editorial review']);
 }else if(mode==='relations'){
  const p=pair('13.01.02','relations-and-enums','prisma');writeFileSync(schema,generator+datasource+p.green);
  const migration=migrate('tenant_relation');assert.match(migration.sql,/FOREIGN KEY \("tenantId", "ownerId"\)/);assert.ok(existsSync(generated));
  await db.query('INSERT INTO "User" (id,"tenantId") VALUES (1,$1),(2,$2)',['alpha','beta']);
  await db.query('INSERT INTO "Task" (id,"tenantId","ownerId") VALUES (1,$1,1)',['alpha']);
  await assert.rejects(db.query('INSERT INTO "Task" (id,"tenantId","ownerId") VALUES (2,$1,2)',['alpha']),e=>e.code==='23503');
  await assert.rejects(db.query('UPDATE "Task" SET state=$1 WHERE id=1',['UNKNOWN']),e=>e.code==='22P02');
  record(p,['actual generated migration with composite foreign key','same tenant accepted','foreign tenant and invalid enum rejected'],{migrationSha256:migration.sha256},['actor authorization and independent editorial review']);
 }else if(mode==='generation-config'){
  const p=pair('13.01.03','explicit-client-generation','ts'),cfg=pair('13.01.05','prisma-config-env','ts'),schemaPair=pair('13.01.01','schema-and-generator','prisma');
  writeFileSync(schema,schemaPair.green);writeFileSync(config,cfg.green,{mode:0o600});writeFileSync(join(dir,'src','database.ts'),p.green);
  const compile=options=>command(tsc,['--noEmit','--strict','--skipLibCheck','--target','ES2022','--module','ESNext','--moduleResolution','Bundler','--allowImportingTsExtensions','src/database.ts'],options);
  assert.ok(!existsSync(generated));const missing=compile({expected:1});assert.match(missing.stdout+missing.stderr,/TS2307/);assert.match(missing.stdout+missing.stderr,/generated\/prisma\/client/);
  const absent={...env};delete absent.DATABASE_URL;const denied=prisma(['validate'],{env:absent,expected:1});assert.match(denied.stdout+denied.stderr,/DATABASE_URL/);assert.ok(!(denied.stdout+denied.stderr).includes(url));
  writeFileSync(join(dir,'.env'),'DATABASE_URL='+url+'\n',{mode:0o600});
  prisma(['validate'],{env:absent});prisma(['generate'],{env:absent});assert.ok(existsSync(generated));compile({env:absent});
  record(p,['exact lesson import fails before generation','actual pinned generate','exact TypeScript import compiles after generation'],{missingGeneratedImportRejected:true,generatedTypecheckPassed:true},['independent editorial and accessibility review']);
  record(cfg,['exact dotenv config loaded by CLI','missing DATABASE_URL rejected without URL leak','dotenv-driven validate and generate'],{dotenvLoaded:true,missingEnvRejected:true},['deployment credential boundary and browser bundle inspection']);
 }else{
  const p=pair('13.01.07','repeatable-seed-strategy','ts');
  writeFileSync(schema,generator+datasource+'model User {\n id Int @id @default(autoincrement())\n tenantId String\n email String\n @@unique([tenantId,email])\n}\n');
  writeFileSync(config,configWithShadow(true),{mode:0o600});const migration=migrate('seed_user');
  await db.query('INSERT INTO "User" ("tenantId",email) VALUES ($1,$2)',['other','unrelated@example.test']);
  const seed=body=>'import {PrismaClient} from "./generated/prisma/client.ts";\nimport {PrismaPg} from "@prisma/adapter-pg";\nconst prisma=new PrismaClient({adapter:new PrismaPg({connectionString:process.env.DATABASE_URL!})});\ntry {\n'+body+'\n}finally{await prisma.$disconnect();}\n';
  writeFileSync(join(dir,'seed.ts'),seed(p.red));prisma(['db','seed']);const wrong=prisma(['db','seed'],{expected:1});assert.match(wrong.stdout+wrong.stderr,/P2002|Unique constraint failed/);
  await db.query('DELETE FROM "User" WHERE "tenantId"=$1',['demo']);
  writeFileSync(join(dir,'seed.ts'),seed(p.green));prisma(['db','seed']);prisma(['db','seed']);
  assert.deepEqual(await rows('SELECT "tenantId",email FROM "User" ORDER BY "tenantId"'),[{tenantId:'demo',email:'learner@example.test'},{tenantId:'other',email:'unrelated@example.test'}]);
  record(p,['actual migrate and generate','red CLI seed twice rejects duplicate','green CLI seed twice idempotent','unrelated tenant preserved'],{migrationSha256:migration.sha256,seedRuns:2},['production authorization and independent editorial review']);
 }
 assert.ok(receipts.length);
 for(const r of receipts)console.log('SETUP_PROJECT '+JSON.stringify(r));
}finally{await db.end().catch(()=>{});rmSync(dir,{recursive:true,force:true});}
