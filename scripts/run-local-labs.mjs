// Cross-platform, manifest-driven offline lab test runner.
// Run only checked-in, explicitly named test files, in small process batches.
// Avoid Windows cmd.exe's 8191-character command-line limit.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { sqlLabTimeout, nestLabEnvironment } from './pg-lab-policy.mjs';
import { remainingIds, remainingReceiptPath, verifyRemainingProjection } from './remaining-persistence-provenance-wave28.mjs';
import { assertP1Checkout } from './p1-publication-review.mjs';
import assert from 'node:assert/strict';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const labsRoot=path.join(root,'labs');
const files=[];
const browserFiles=[];
const nestFiles=[];
const sqlFiles=[];
const performanceFiles=[];
const operationsFiles=[];
const prismaFiles=[];
const remainingFiles=[];
const seen=new Set();
const predecessorOnly=process.argv[2]==='--predecessor';
assert.ok(process.argv.length===2||process.argv.length===3&&predecessorOnly);
if(predecessorOnly){assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');assertP1Checkout(root,{reviewOnly:true,expectedHead:process.env.GITHUB_SHA});verifyRemainingProjection(JSON.parse(fs.readFileSync(path.join(root,remainingReceiptPath),'utf8')),p=>fs.readFileSync(path.join(root,p),'utf8'));}
for(const entry of fs.readdirSync(labsRoot,{withFileTypes:true}).filter(x=>x.isDirectory()).sort((a,b)=>a.name.localeCompare(b.name))){
 const manifestPath=path.join(labsRoot,entry.name,'lab.json');
 if(!fs.existsSync(manifestPath))continue;
 const manifest=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
 const testFile=manifest.tests;
 if(typeof testFile!=='string'||!/^labs\/[a-z0-9-]+\/solution\.test\.(mjs|tsx)$/.test(testFile)){
  throw new Error('Untrusted or unsupported local lab test path: '+String(testFile));
 }
 const resolved=path.resolve(root,testFile);
 if(!resolved.startsWith(root+path.sep)||!fs.statSync(resolved).isFile())throw new Error('Missing or outside-root lab test: '+testFile);
 if(seen.has(resolved))throw new Error('Duplicate lab acceptance file: '+testFile);
 seen.add(resolved);
 // Real-browser labs must not start dozens of Chromium processes in one test batch.
 if(manifest.runtime==='postgresql-17-local'){
  sqlLabTimeout(testFile);
  sqlFiles.push(testFile);
 }else if(manifest.runtime==='postgresql-17-disposable-docker'){
  if(!/^labs\/persistence-12-04-0[1-8]\/solution\.test\.mjs$/.test(testFile))throw Error('Unexpected performance lab path: '+testFile);
  performanceFiles.push(testFile);
 }else if(manifest.runtime==='postgresql-17-operations-hosted'){
  if(!/^labs\/persistence-12-05-0[1-8]\/solution\.test\.mjs$/.test(testFile))throw Error('Unexpected Operations lab path: '+testFile);
  operationsFiles.push(testFile);
 }else if(manifest.runtime==='prisma-7-disposable-hosted'){
  if(!/^labs\/persistence-13-0[12]-0[1-8]\/solution\.test\.mjs$/.test(testFile))throw Error('Unexpected Prisma lab path: '+testFile);
  prismaFiles.push(testFile);
 }else if(manifest.runtime==='persistence-remaining-disposable-hosted'){
  if(!/^labs\/persistence-(?:13-0[34]|14-0[1-4])-0[1-8]\/solution\.test\.mjs$/.test(testFile))throw Error('Unexpected remaining persistence lab path: '+testFile);
  remainingFiles.push(testFile);
 }else if(typeof manifest.runtime==='string'&&manifest.runtime==='node-24-nestjs-12-typescript-6')nestFiles.push(testFile);
 else if(typeof manifest.runtime==='string'&&manifest.runtime.includes('browser'))browserFiles.push(testFile);
 else files.push(testFile);
}
if(!files.length&&!browserFiles.length&&!nestFiles.length&&!sqlFiles.length&&!performanceFiles.length&&!operationsFiles.length&&!prismaFiles.length&&!remainingFiles.length)throw new Error('No local labs discovered');

const batchSize=20;
for(let i=0;i<files.length;i+=batchSize){
 const batch=files.slice(i,i+batchSize);
 console.log('\n=== Local labs '+(i+1)+'–'+(i+batch.length)+' of '+files.length+' ===');
 // No shell: Node receives an argv array, preventing Windows shell length problems.
 const result=spawnSync(process.execPath,['--import','tsx','--test',...batch],{
  cwd:root,env:process.env,stdio:'inherit',timeout:180000,
 });
 if(result.error||result.status!==0){
  console.error('Lab batch failed:',result.error?.message??'exit '+result.status);
  process.exitCode=1;
  break;
 }
}

if(!process.exitCode){
 for(const file of browserFiles){
  console.log('\n=== Browser-backed local lab: '+file+' ===');
  // Next SSR hydration compiles an isolated production Next fixture. Do not
  // inherit the short single-browser timeout for the build + hydration pass.
  const timeout=file.includes('forms-query-ssr-hydration/')
   ? 900_000 : 300_000;
  const result=spawnSync(process.execPath,['--import','tsx','--test',file],{
   cwd:root,env:process.env,stdio:'inherit',timeout,
  });
  if(result.error||result.status!==0){
   console.error('Browser-backed lab failed:',result.error?.message??'exit '+result.status);
   process.exitCode=1;
   break;
  }
 }
}
if(!process.exitCode){
 for(const file of nestFiles){
  console.log('\n=== Isolated NestJS local lab: '+file+' ===');
  const result=spawnSync(process.execPath,['--test',file],{cwd:root,env:nestLabEnvironment(process.env,sqlFiles.length>0),stdio:'inherit',timeout:480000});
  if(result.error||result.status!==0){console.error('NestJS lab failed:',result.error?.message??'exit '+result.status);process.exitCode=1;break;}
 }
}
if(!process.exitCode){
 for(const file of sqlFiles){
  console.log('\n=== Isolated PostgreSQL local lab: '+file+' ===');
  const result=spawnSync(process.execPath,['--test',file],{cwd:root,env:process.env,stdio:'inherit',timeout:sqlLabTimeout(file)});
  if(result.error||result.status!==0){console.error('PostgreSQL lab failed:',result.error?.message??'exit '+result.status);process.exitCode=1;break;}
 }
}
if(!process.exitCode)for(const file of performanceFiles){
 console.log('\n=== Disposable performance lab: '+file+' ===');
 const result=spawnSync(process.execPath,['--test',file],{cwd:root,env:process.env,stdio:'inherit',timeout:200000});
 if(result.error||result.status!==0){console.error('Performance lab failed:',result.error?.message??'exit '+result.status);process.exitCode=1;break;}
}
if(!process.exitCode)for(const file of operationsFiles){
 console.log('\n=== Disposable Operations lab: '+file+' ===');
 const result=spawnSync(process.execPath,['--test',file],{cwd:root,env:process.env,stdio:'inherit',timeout:920000});
 if(result.error||result.status!==0){console.error('Operations lab failed:',result.error?.message??'exit '+result.status);process.exitCode=1;break;}
}
if(!process.exitCode)for(const file of prismaFiles){
 console.log('\n=== Disposable Prisma lab: '+file+' ===');
 const result=spawnSync(process.execPath,['--test',file],{cwd:root,env:process.env,stdio:'inherit',timeout:920000});
 if(result.error||result.status!==0){console.error('Prisma lab failed:',result.error?.message??'exit '+result.status);process.exitCode=1;break;}
}
if(predecessorOnly){assert.equal(remainingFiles.length,48);assert.deepEqual(remainingFiles.map(p=>p.split('/')[1].slice('persistence-'.length).replaceAll('-','.')).sort(),remainingIds);assert.equal(seen.size,489);}
if(!process.exitCode&&!predecessorOnly)for(const file of remainingFiles){
 console.log('\n=== Dedicated disposable persistence lab: '+file+' ===');
 const result=spawnSync(process.execPath,['--test',file],{cwd:root,env:process.env,stdio:'inherit',timeout:2460000});
 if(result.error||result.status!==0){console.error('Persistence lab failed:',result.error?.message??'exit '+result.status);process.exitCode=1;break;}
}
if(!process.exitCode&&predecessorOnly)console.log('441 predecessor lab fixtures passed; 48 new wrappers assigned to separate required runtime jobs.');
if(!process.exitCode&&!predecessorOnly)console.log('All '+(files.length+browserFiles.length+nestFiles.length+sqlFiles.length+performanceFiles.length+operationsFiles.length+prismaFiles.length+remainingFiles.length)+' instructor lab test files completed successfully.');

