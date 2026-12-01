/** Independent final gate: same-run exact archive and all required successful jobs. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {hash,remainingIds} from './remaining-persistence-provenance-wave28.mjs';
import {suiteFor} from './persistence-review-exercise.mjs';
const [dir,...extra]=process.argv.slice(2);assert.ok(dir&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.GITHUB_REF,'refs/heads/qualification/integration-wave-10');const run=Number(process.env.GITHUB_RUN_ID),head=process.env.GITHUB_SHA,api='repos/Vaydelux/Full-Stack-Academy/actions',gh=p=>execFileSync('gh',['api',p],{timeout:120000,maxBuffer:32*1024*1024}),json=p=>JSON.parse(gh(p));assert.ok(Number.isSafeInteger(run));
const status=json(api+'/runs/'+run);assert.equal(status.head_sha,head);assert.equal(status.head_branch,'qualification/integration-wave-10');
const jobs=json(api+'/runs/'+run+'/jobs?per_page=100').jobs,ss=[...new Set(remainingIds.map(suiteFor))].sort();
const expected=['prepare','baseline-labs',...ss.map(s=>'replay ('+s+')'),...['0','1','2'].map(s=>'offline ('+s+')'),...['chromium','firefox'].flatMap(e=>['0','1','2'].map(s=>'browser ('+e+', '+s+')'))].sort();
const done=jobs.filter(j=>j.name!=='integrate');assert.deepEqual(done.map(j=>j.name).sort(),expected);assert.ok(done.every(j=>j.conclusion==='success'&&j.head_sha===head));assert.equal(done.length,27);
const aa=json(api+'/runs/'+run+'/artifacts?per_page=100').artifacts.filter(a=>a.name==='wave30-rebased-candidate-'+head);assert.equal(aa.length,1);const a=aa[0];assert.equal(a.expired,false);assert.equal(a.workflow_run.id,run);assert.equal(a.workflow_run.head_sha,head);assert.match(a.digest,/^sha256:[a-f0-9]{64}$/);const zip=gh(api+'/artifacts/'+a.id+'/zip');assert.equal('sha256:'+hash(zip),a.digest);const file=join(process.env.RUNNER_TEMP,'verified-wave30.zip');writeFileSync(file,zip,{flag:'wx'});assert.deepEqual(execFileSync('unzip',['-Z1',file],{encoding:'utf8'}).trim().split('\n').sort(),['candidate.json','candidate.patch']);for(const p of ['candidate.json','candidate.patch'])assert.deepEqual(readFileSync(join(dir,p)),execFileSync('unzip',['-p',file,p],{maxBuffer:16*1024*1024}));console.log(JSON.stringify({head,requiredJobs:done.length,archiveId:a.id,archiveDigest:a.digest,publicationApproved:false}));
