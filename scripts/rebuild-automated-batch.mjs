/** Rebuild the exact previously qualified 410 fixture; then qualify final automated metadata. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {preparedWrites} from './promote-forms-query-rhf.mjs';
import {preparedQueryWrites} from './promote-forms-query-query.mjs';
import {projectNestModule} from './nest-release-projection.mjs';
import {projectSqlModule} from './f9-publication.mjs';
import {buildPersistencePlan} from './persistence-release-plan.mjs';
import {assertP1Checkout,markP1ReviewFixture,REVIEW_FIXTURE_DATE} from './p1-publication-review.mjs';
import {projectionFingerprint,verifyProjectionOnDisk} from './forms-query-projection-integrity.mjs';
import {combineExpected} from './rehearse-p1-p2-publication.mjs';
import {prepareAutomatedRelease} from './automated-batch-release.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),checkpointPath='docs/checkpoint.json';
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p)),exists=p=>fs.existsSync(path.join(root,p));
const write=(p,s)=>{fs.mkdirSync(path.dirname(path.join(root,p)),{recursive:true});fs.writeFileSync(path.join(root,p),s);};
const git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8',timeout:30000,maxBuffer:32*1024*1024});
const run=(...args)=>execFileSync('npm',args,{cwd:root,stdio:'inherit',timeout:7_200_000});
const browser=(...args)=>execFileSync(process.execPath,['scripts/verify-academy-browser.mjs',...args],{cwd:root,stdio:'inherit',timeout:600000});
assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.ACADEMY_AUTOMATED_BATCH,'YES');
assert.equal(process.version,'v24.11.1');
const head=assertP1Checkout(root,{reviewOnly:true}),index=git(['ls-files','--stage','-z']);
assert.equal(json(checkpointPath).snapshot.publishedLessons,338);
const catalog=json('data/curriculum.json');
let expected=new Map(),checkpointBytes=read(checkpointPath);
const verify=()=>{assertP1Checkout(root,{reviewOnly:true,expectedHead:head,allowedChanges:new Set([...expected.keys(),checkpointPath])});assert.equal(git(['ls-files','--stage','-z']),index);if(expected.size)verifyProjectionOnDisk(expected,read);assert.equal(read(checkpointPath),checkpointBytes);};
function add(id,writes,count){
 verify();expected=combineExpected(expected,writes);
 for(const [p,s] of writes)write(p,s);
 write(checkpointPath,JSON.stringify(markP1ReviewFixture(json(checkpointPath),id),null,2)+'\n');
 run('run','checkpoint:write');
 checkpointBytes=read(checkpointPath);assert.equal(json(checkpointPath).snapshot.publishedLessons,count);verify();
}
add('09.02',preparedWrites(REVIEW_FIXTURE_DATE),346);
add('09.03',preparedQueryWrites(REVIEW_FIXTURE_DATE),354);
for(let i=1;i<=4;i++){
 const id='11.0'+i;add(id,projectNestModule(json('release-candidates/nestjs/'+id+'/module.json'),catalog,read,exists),354+i*8);
}
const modules=buildPersistencePlan(catalog,read).modules;
for(let i=1;i<=3;i++){const id='12.0'+i;add(id,projectSqlModule(modules.find(m=>m.id===id),catalog,read,exists).writes,386+i*8);}
assert.deepEqual(projectionFingerprint(expected),{files:463,sha256:'7626e62cabd2ea5d856909bbdf2f9d9c4f509f657f57412b58d9c0a4fde64ba6'},'Reconstructed source differs from passing run 46060265314');
console.log('Exact 463-file fixture reconstructed from successful run 46060265314.');
// The final gate must execute on this reconstructed candidate, not just trust old evidence.
run('ci');verify();
for(const prefix of ['examples/forms-query-vertical/react-client','examples/nestjs-vertical','examples/p5-distributed-runtime']){run('ci','--prefix',prefix);verify();}
run('run','qualify:forms-query:full');verify();
run('run','qualify:forms-query:rhf-browser');verify();
run('run','qualify:forms-query:query-browser');verify();
console.log(JSON.stringify(prepareAutomatedRelease({root,head,expected,checkpoint:json(checkpointPath),read,write,git,run,browser,verify,checkpointPath})));
