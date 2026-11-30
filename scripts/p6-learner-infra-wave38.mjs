/** Verify each learner-editable contract with deliberately broken starter and reference solution. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,lstatSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync,execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {topicPlan,topicIds} from './late-topic-exercises.mjs';
import {collectStaticDependencies} from './late-topic-static-dependencies.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),base='examples/p6-learner-infra-wave38',read=p=>readFileSync(join(root,p)),manifest=JSON.parse(read(base+'/manifest.json')),hash=b=>createHash('sha256').update(b).digest('hex'),[module,out,...extra]=process.argv.slice(2);
assert.ok(manifest.modules.includes(module)&&out&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');assert.equal(process.version,'v24.11.1');const git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8'}).trim();assert.equal(git('rev-parse','HEAD'),process.env.GITHUB_SHA);assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');
const ids=topicIds(module);assert.deepEqual(manifest.topics.filter(t=>t.id.startsWith(module+'.')).map(t=>t.id),ids);const rows=[];
for(const id of ids){
 const dir=base+'/'+id+'/',t=manifest.topics.find(t=>t.id===id),p=topicPlan(id),test=dir+'acceptance.test.mjs',paths=['starter.mjs','solution.mjs','acceptance.test.mjs','README.md'].map(x=>dir+x);for(const path of paths){const s=lstatSync(join(root,path));assert.ok(s.isFile()&&!s.isSymbolicLink());}
 const observed={};for(const mode of ['starter','solution']){
  const env={PATH:process.env.PATH,HOME:process.env.HOME,TMPDIR:process.env.RUNNER_TEMP,ACADEMY_LEARNER_MODE:mode,NO_COLOR:'1',GITHUB_ACTIONS:'true',RUNNER_OS:'Linux',...Object.fromEntries(['ACADEMY_TESTING_ROOT','ACADEMY_BROWSER_ROOT','ACADEMY_NODE_IMAGE','ACADEMY_DOCKER_ISOLATED','ACADEMY_DISTRIBUTED_PG_ISOLATED','ACADEMY_DISTRIBUTED_PG_URL'].filter(k=>process.env[k]).map(k=>[k,process.env[k]]))};
  const r=spawnSync(process.execPath,['--test','--test-reporter=tap',test],{cwd:root,env,encoding:'utf8',timeout:180000,maxBuffer:4*1024*1024});process.stdout.write(r.stdout??'');process.stderr.write(r.stderr??'');assert.ok(!r.error&&!r.signal);assert.equal(r.status,mode==='starter'?1:0,id+' '+mode);
  const lines=r.stdout.split(/\r?\n/);assert.equal(lines.filter(l=>l==='# tests 1').length,1);assert.equal(lines.filter(l=>l==='# pass '+(mode==='starter'?0:1)).length,1);assert.equal(lines.filter(l=>l==='# fail '+(mode==='starter'?1:0)).length,1);for(const k of ['cancelled','skipped','todo'])assert.equal(lines.filter(l=>l==='# '+k+' 0').length,1);
  assert.ok(lines.some(l=>l.startsWith((mode==='starter'?'not ok 1 - ':'ok 1 - ')+id+' ')),'Wrong test failed/passed');
  if(mode==='starter')assert.ok(/ERR_ASSERTION|Missing expected rejection|Missing expected exception/.test(r.stdout),'Starter must fail an acceptance assertion, not environment setup');observed[mode]={exit:r.status,logSha256:hash(r.stdout)};
 }
 const deps=collectStaticDependencies(test,[dir+'starter.mjs',dir+'solution.mjs',...(module==='19.03'?['examples/nestjs-vertical/package-lock.json','examples/p5-distributed-runtime/package-lock.json']:module==='20.01'?['examples/p6-runtime/Dockerfile','examples/p6-runtime/serve.mjs']:[])],read).map(path=>({path,sha256:hash(read(path))}));
 rows.push({id,title:p.title,source:p.source,manuscriptSha256:p.manuscriptSha256,sourceExerciseSha256:p.exerciseSha256,files:paths.map(path=>({path,sha256:hash(read(path))})),dependencies:deps,observed,starterRejected:true,solutionPassed:true,editableLearnerContract:true,remaining:t.remaining,fullAcceptanceApproved:false,publicationApproved:false});
}
assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');writeFileSync(out,JSON.stringify({commit:process.env.GITHUB_SHA,module,topics:rows,publicationApproved:false,fullAcceptanceApproved:false},null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({module,topics:rows.length,starterRejected:rows.length,solutionPassed:rows.length,publicationApproved:false}));
