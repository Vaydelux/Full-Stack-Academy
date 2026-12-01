import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync,spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {topicPlan} from './late-topic-exercises.mjs';
import {collectStaticDependencies} from './late-topic-static-dependencies.mjs';
const [id,out,...extra]=process.argv.slice(2),ids=["24.01.04","24.01.05","24.01.06","24.01.07","24.01.08","24.03.04","24.03.05","24.03.07","24.03.08","24.04.02","24.04.05","24.04.07","25.02.08","25.03.07","25.04.06","25.04.07","26.01.08","26.02.06","26.02.07","26.03.06","26.03.07","26.04.05","26.04.06","27.01.02","27.01.08","27.04.02","27.04.04","27.04.05","27.04.08","27.05.04","27.05.05","27.05.06","27.05.07","27.05.08"];assert.ok(ids.includes(id)&&out&&!extra.length);
assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');assert.equal(process.version,'v24.11.1');
const git=(...a)=>execFileSync('git',a,{encoding:'utf8'}).trim();assert.equal(git('rev-parse','HEAD'),process.env.GITHUB_SHA);assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');
const dir='examples/late-alignment-wave52-p7/'+id+'/',acceptance=dir+'acceptance.test.mjs',sha=b=>createHash('sha256').update(b).digest('hex'),files=['starter.mjs','solution.mjs','acceptance.test.mjs','README.md'].map(x=>dir+x),observations={};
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
