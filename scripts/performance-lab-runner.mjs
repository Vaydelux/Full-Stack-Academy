/** Run one source-bound instructor comparison, including from a verified review worktree. */
import assert from 'node:assert/strict';
import {readFileSync,realpathSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {execFileSync,spawnSync} from 'node:child_process';
import {loadContract} from './persistence-exact-runtime.mjs';
import {verifyPerformanceAdoption} from './performance-adoption-checkout.mjs';
import {nestedTestEnvironment} from './nested-test-environment.mjs';
import {verifyPerformanceReview,performanceIds} from './performance-rehearsal-guard.mjs';
const root=realpathSync(fileURLToPath(new URL('../',import.meta.url)));
export function runPerformanceLab(id,env=process.env){
 assert.ok(performanceIds.includes(id));
 let source=root;
 if(env.ACADEMY_PERFORMANCE_ADOPTION==='YES')source=verifyPerformanceAdoption(root,env).source;
 else if(env.ACADEMY_PERFORMANCE_OFFLINE==='YES'){
  verifyPerformanceReview(root,env);
  source=realpathSync(env.ACADEMY_PERFORMANCE_SOURCE_ROOT);
  assert.notEqual(source,root);
  assert.equal(execFileSync('git',['rev-parse','HEAD'],{cwd:source,encoding:'utf8'}).trim(),env.GITHUB_SHA);
  assert.equal(execFileSync('git',['status','--porcelain=v1','--untracked-files=all'],{cwd:source,encoding:'utf8'}),'');
 }
 const c=loadContract(id,p=>readFileSync(join(source,p),'utf8')),dir=join(root,'labs','persistence-'+id.replaceAll('.','-'));
 for(const [p,body] of [['starter.sql',c.red],['solution.sql',c.green],[c.topic.qualificationKind==='sql-contract'?'acceptance.sql':'acceptance.md',c.contract]])assert.equal(readFileSync(join(dir,p),'utf8'),body,'Instructor fixture drift '+p);
 const result=spawnSync('bash',['scripts/qualify-persistence-exact.sh',id],{cwd:source,env:nestedTestEnvironment(env),stdio:'inherit',timeout:170000});
 assert.ok(!result.error&&!result.signal);assert.equal(result.status,0,'Disposable instructor comparison failed '+id);
}
