import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync,spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {topicPlan} from './late-topic-exercises.mjs';
import {collectStaticDependencies} from './late-topic-static-dependencies.mjs';
const [id,out,...extra]=process.argv.slice(2),ids=["15.02.06","15.02.07","15.03.07","15.04.04","15.04.07","15.04.08","17.02.08","17.03.05","17.03.06","18.01.04","18.01.06","18.01.08","18.02.04","18.02.05","18.02.07","18.02.08","18.03.07","18.04.04","18.04.05","18.04.06","18.04.07"];assert.ok(ids.includes(id)&&out&&!extra.length);
assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');assert.equal(process.version,'v24.11.1');
const git=(...a)=>execFileSync('git',a,{encoding:'utf8'}).trim();assert.equal(git('rev-parse','HEAD'),process.env.GITHUB_SHA);assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');
const dir='examples/late-alignment-wave52-p5/'+id+'/',acceptance=dir+'acceptance.test.mjs',sha=b=>createHash('sha256').update(b).digest('hex'),files=['starter.mjs','solution.mjs','acceptance.test.mjs','README.md'].map(x=>dir+x),observations={};
for(const mode of ['starter','solution']){
 const r=spawnSync(process.execPath,['--test','--test-reporter=tap',acceptance],{encoding:'utf8',timeout:60000,env:{PATH:process.env.PATH,HOME:process.env.HOME,TMPDIR:process.env.RUNNER_TEMP,NO_COLOR:'1',ACADEMY_LEARNER_MODE:mode}});
 process.stdout.write(r.stdout??'');process.stderr.write(r.stderr??'');assert.ok(!r.error&&!r.signal);assert.equal(r.status,mode==='starter'?1:0);
 const lines=r.stdout.split(/\r?\n/);for(const x of ['# tests 1','# pass '+(mode==='starter'?0:1),'# fail '+(mode==='starter'?1:0),'# cancelled 0','# skipped 0','# todo 0'])assert.equal(lines.filter(l=>l===x).length,1,x);
 assert.ok(lines.some(l=>l.startsWith((mode==='starter'?'not ok 1 - ':'ok 1 - ')+id+' ')));if(mode==='starter')assert.match(r.stdout,/ERR_ASSERTION/);
 observations[mode]={exit:r.status,logSha256:sha(r.stdout)};
}
const p=topicPlan(id),dependencies=collectStaticDependencies(acceptance,files.slice(0,2),readFileSync);
assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');
writeFileSync(out,JSON.stringify({schemaVersion:1,commit:process.env.GITHUB_SHA,id,manuscriptSha256:p.manuscriptSha256,files:[...new Set([...files,...dependencies])].map(path=>({path,sha256:sha(readFileSync(path))})),observations,starterRejected:true,solutionPassed:true,semanticAlignmentApproved:false,publicationApproved:false,creditEnabled:false},null,2)+'\n',{flag:'wx'});
