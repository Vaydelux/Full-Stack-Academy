/** Run real isolated suite; never report artifact-only checks as learner grading. */
import assert from 'node:assert/strict';
import {readFileSync,realpathSync,mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync,execFileSync} from 'node:child_process';
import {remainingIds,hasRemainingProvenance} from './remaining-persistence-provenance-wave28.mjs';
import {suiteFor,verifySuiteLog} from './persistence-review-exercise.mjs';
import {nestedTestEnvironment} from './nested-test-environment.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),read=p=>readFileSync(join(root,p),'utf8');
export function runRemainingLab(id,env=process.env){
 assert.ok(remainingIds.includes(id));assert.equal(env.GITHUB_ACTIONS,'true');assert.equal(env.RUNNER_OS,'Linux');assert.equal(process.version,'v24.11.1');const git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8'});assert.equal(git('rev-parse','HEAD').trim(),env.GITHUB_SHA);assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');assert.ok(hasRemainingProvenance(JSON.parse(read('src/content/lessons/'+id+'.meta.json')),read));
 const temp=mkdtempSync(join(realpathSync(env.RUNNER_TEMP),'remaining-persistence-')),suite=suiteFor(id),supabase=suite.startsWith('supabase'),args=[supabase?'scripts/qualify-supabase-local.sh':'scripts/qualify-prisma-topic-data.sh',...(supabase?[temp]:[])];
 try{const r=spawnSync('bash',args,{cwd:root,env:{...nestedTestEnvironment(env),ACADEMY_TOPIC_SUITE:suite,ACADEMY_SUPABASE_SUITE:suite.startsWith('supabase-')?suite.slice(9):'baseline'},encoding:'utf8',maxBuffer:16*1024*1024,timeout:2340000});assert.ok(!r.error&&!r.signal);assert.equal(r.status,0,'Disposable instructor suite failed '+suite);assert.ok(verifySuiteLog(suite,r.stdout).topics.some(t=>t.id===id));assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');}finally{rmSync(temp,{recursive:true,force:true});}
}
