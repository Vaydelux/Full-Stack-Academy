import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync,spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {topicPlan} from './late-topic-exercises.mjs';
import {collectStaticDependencies} from './late-topic-static-dependencies.mjs';
const [id,out,...extra]=process.argv.slice(2),ids=["16.04.06","17.03.04","17.03.07","17.02.05","18.01.07","19.03.01","19.03.02","19.03.03","19.03.08","20.01.03","20.01.08","20.04.02","21.01.04","21.01.05","22.02.02","25.01.04","25.01.05","25.01.08","25.03.05","25.03.08","26.01.06","26.01.07","26.02.08","26.03.08","26.04.08","27.02.02","27.02.07","27.02.08","27.03.05","27.01.07"];assert.ok(ids.includes(id)&&out&&!extra.length);
assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');assert.equal(process.version,'v24.11.1');
const git=(...a)=>execFileSync('git',a,{encoding:'utf8'}).trim();assert.equal(git('rev-parse','HEAD'),process.env.GITHUB_SHA);assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');
const dir='examples/late-specialized-wave51/'+id+'/',acceptance=dir+'acceptance.test.mjs',sha=b=>createHash('sha256').update(b).digest('hex'),files=['starter.mjs','solution.mjs','acceptance.test.mjs','README.md'].map(x=>dir+x),observations={};
for(const mode of ['starter','solution']){
 const r=spawnSync(process.execPath,['--test','--test-reporter=tap',acceptance],{encoding:'utf8',timeout:150000,env:{PATH:process.env.PATH,HOME:process.env.HOME,TMPDIR:process.env.RUNNER_TEMP,NO_COLOR:'1',ACADEMY_LEARNER_MODE:mode,...Object.fromEntries(['ACADEMY_SPEC_ROOT','ACADEMY_SPEC_REDIS','ACADEMY_SPEC_PG','ACADEMY_SPEC_CONTAINER','ACADEMY_SPEC_K6'].filter(k=>process.env[k]!==undefined).map(k=>[k,process.env[k]]))}});
 process.stdout.write(r.stdout??'');process.stderr.write(r.stderr??'');assert.ok(!r.error&&!r.signal);assert.equal(r.status,mode==='starter'?1:0);
 const lines=r.stdout.split(/\r?\n/);for(const x of ['# tests 1','# pass '+(mode==='starter'?0:1),'# fail '+(mode==='starter'?1:0),'# cancelled 0','# skipped 0','# todo 0'])assert.equal(lines.filter(l=>l===x).length,1,x);
 assert.ok(lines.some(l=>l.startsWith((mode==='starter'?'not ok 1 - ':'ok 1 - ')+id+' ')));if(mode==='starter'){assert.match(r.stdout,/ERR_ASSERTION/);if(id==='20.04.02')assert.match(r.stdout,/app port must not be published/);}
 observations[mode]={exit:r.status,logSha256:sha(r.stdout)};
}
const p=topicPlan(id),dependencies=collectStaticDependencies(acceptance,files.slice(0,2),readFileSync);
assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');
writeFileSync(out,JSON.stringify({schemaVersion:1,commit:process.env.GITHUB_SHA,id,manuscriptSha256:p.manuscriptSha256,files:[...new Set([...files,...dependencies])].map(path=>({path,sha256:sha(readFileSync(path))})),observations,starterRejected:true,solutionPassed:true,semanticAlignmentApproved:false,publicationApproved:false,creditEnabled:false},null,2)+'\n',{flag:'wx'});
