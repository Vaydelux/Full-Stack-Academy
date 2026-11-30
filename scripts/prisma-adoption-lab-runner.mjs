import assert from 'node:assert/strict';
import {readFileSync,realpathSync,mkdtempSync,rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {spawnSync,execFileSync} from 'node:child_process';
import {prismaIds,hasPrismaAdoptionProvenance} from './prisma-adoption-provenance.mjs';
import {suiteFor,verifySuiteLog,sourceBinding} from './persistence-review-exercise.mjs';
import {nestedTestEnvironment} from './nested-test-environment.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),read=p=>readFileSync(join(root,p),'utf8');
const modes={'13.01.01':'schema','13.01.02':'relations','13.01.03':'generation-config','13.01.05':'generation-config','13.01.07':'seed'};
export function runPrismaLab(id,env=process.env){
 assert.ok(prismaIds.includes(id));assert.equal(env.GITHUB_ACTIONS,'true');assert.equal(env.RUNNER_OS,'Linux');assert.equal(process.version,'v24.11.1');
 const git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8'});assert.equal(git('rev-parse','HEAD').trim(),env.GITHUB_SHA);assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');assert.ok(hasPrismaAdoptionProvenance(JSON.parse(read('src/content/lessons/'+id+'.meta.json')),read));
 const temp=mkdtempSync(join(realpathSync(env.RUNNER_TEMP),'prisma-adoption-lab-')),mode=modes[id],data=id.startsWith('13.02'),suite=suiteFor(id),args=['scripts/qualify-prisma-topic-data.sh',...(data?['--learner-self-test',id]:mode?['--setup-project',mode]:[])];
 try{
  const r=spawnSync('bash',args,{cwd:root,env:{...nestedTestEnvironment(env),RUNNER_TEMP:temp,ACADEMY_TOPIC_SUITE:suite},encoding:'utf8',maxBuffer:16*1024*1024,timeout:840000});assert.ok(!r.error&&!r.signal);assert.equal(r.status,0,'Disposable Prisma instructor acceptance failed '+id);
  if(data){const result=r.stdout.split(/\r?\n/).filter(l=>l.startsWith('{"id":')).map(l=>JSON.parse(l)).find(x=>x.id===id&&x.wrongRejected===true);assert.ok(result?.correctAccepted===true&&result.learnerSha256===sourceBinding(id).assets['solution.ts']&&result.publicationApproved===false);}
  else if(mode){const row=r.stdout.split(/\r?\n/).filter(l=>l.startsWith('SETUP_PROJECT ')).map(l=>JSON.parse(l.slice(14))).find(x=>x.id===id);assert.ok(row&&row.sourceDigest===sourceBinding(id).sourceDigest&&row.publicationApproved===false&&row.checks.length);}
  else assert.ok(verifySuiteLog(suite,r.stdout).topics.some(t=>t.id===id));
  assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');
 }finally{rmSync(temp,{recursive:true,force:true});}
}
