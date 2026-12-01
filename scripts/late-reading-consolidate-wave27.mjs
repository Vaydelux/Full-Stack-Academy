/** Exact source binding and verified prior Chromium artifacts; no new publication claim. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,readdirSync,lstatSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const root=fileURLToPath(new URL('../',import.meta.url)),prior='432b0fe9cf99ed98e2c000575130af901945c660',run=46484891942,api='repos/Vaydelux/Full-Stack-Academy/actions',head=process.env.GITHUB_SHA;
const [dir,out,...extra]=process.argv.slice(2);assert.ok(dir&&out&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');
const git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024}),gh=p=>execFileSync('gh',['api',p],{timeout:120000,maxBuffer:32*1024*1024}),json=p=>JSON.parse(gh(p)),sha=b=>createHash('sha256').update(b).digest('hex');
assert.equal(git('rev-parse','HEAD').trim(),head);git('merge-base','--is-ancestor',prior,head);
const allowed=new Set(['examples/p4-foundations/scripts/verify-source.mjs','examples/p4-foundations/tests/source.test.mjs','scripts/persistence-wave24-evidence.mjs','scripts/apply-qualified-prisma-wave26.mjs','.github/workflows/apply-prisma-wave26.yml','docs/qualification-wave-26.md','scripts/late-reading-wave26.mjs','.github/workflows/late-reading-wave27.yml','scripts/late-reading-consolidate-wave27.mjs','examples/p4-runtime/prisma/topic-data/advanced-project-wave26.mjs','scripts/prisma-advanced-wave27.sh','examples/p4-runtime/prisma/topic-data/advanced-extra-wave27.mjs','.github/workflows/prisma-advanced-wave27.yml','docs/qualification-wave-27.md']);
for(const p of git('diff','--name-only',prior,head).trim().split('\n').filter(Boolean))assert.ok(allowed.has(p),'Reading source or runtime dependency changed: '+p);
const status=json(api+'/runs/'+run);assert.equal(status.head_sha,prior);const jobs=json(api+'/runs/'+run+'/jobs?per_page=100').jobs,artifacts=json(api+'/runs/'+run+'/artifacts?per_page=100').artifacts;
const catalog=JSON.parse(readFileSync(join(root,'data/curriculum.json'),'utf8')),phases={P5:[15,18,119],P6:[19,23,144],P7:[24,27,136]},rows=[],sourceArtifacts=[];
const names=Object.keys(phases).flatMap(p=>['0','1'].map(s=>'late-reading-'+p+'-firefox-'+s)).sort();assert.deepEqual(readdirSync(dir).sort(),names);
for(const [phase,[min,max,n]] of Object.entries(phases)){
 const ids=catalog.lessons.filter(t=>Number(t.id.slice(0,2))>=min&&Number(t.id.slice(0,2))<=max&&t.id!=='15.02.04').map(t=>t.id).sort();assert.equal(ids.length,n);
 for(const engine of ['chromium','firefox'])for(const shard of ['0','1']){
  const name='late-reading-'+phase+'-'+engine+'-'+shard;let b,commit;
  if(engine==='chromium'){
   const j=jobs.find(x=>x.name==='reading ('+phase+', chromium, '+shard+')');assert.ok(j&&j.conclusion==='success'&&j.head_sha===prior);
   const aa=artifacts.filter(x=>x.name===name);assert.equal(aa.length,1);const a=aa[0];assert.equal(a.expired,false);assert.equal(a.workflow_run.id,run);assert.equal(a.workflow_run.head_sha,prior);assert.match(a.digest,/^sha256:[a-f0-9]{64}$/);
   const zip=gh(api+'/artifacts/'+a.id+'/zip');assert.equal('sha256:'+sha(zip),a.digest);const z=join(process.env.RUNNER_TEMP,name+'.zip');writeFileSync(z,zip,{flag:'wx'});assert.equal(execFileSync('unzip',['-Z1',z],{encoding:'utf8'}).trim(),'reading-wave26.json');b=execFileSync('unzip',['-p',z,'reading-wave26.json'],{maxBuffer:4*1024*1024});commit=prior;sourceArtifacts.push({name,id:a.id,digest:a.digest});
  }else{const p=join(dir,name,'reading-wave26.json'),s=lstatSync(p);assert.ok(s.isFile()&&!s.isSymbolicLink()&&s.size<4*1024*1024);b=readFileSync(p);commit=head;}
  const r=JSON.parse(b);assert.equal(r.commit,commit);assert.equal(r.phase,phase);assert.equal(r.engine,engine);assert.equal(r.shard,shard);assert.equal(r.readingBrowserSmokePassed,true);assert.equal(r.labCertified,false);assert.equal(r.publicationApproved,false);assert.equal(r.manualReviewRequired,true);
  assert.deepEqual(r.topics.map(x=>x.id),ids.filter((_,i)=>i%2===Number(shard)));for(const t of r.topics){assert.equal(t.viewports,3);assert.equal(t.progressUnchanged,true);assert.equal(t.noindex,true);}
  assert.equal(r.viewportChecks,r.topics.length*3);rows.push({name,commit,sha256:sha(b),topics:r.topics,viewportChecks:r.viewportChecks});
 }
}
assert.equal(rows.length,12);assert.equal(rows.reduce((n,r)=>n+r.viewportChecks,0),2394);assert.equal(new Set(rows.flatMap(r=>r.topics.map(t=>t.id))).size,399);
writeFileSync(out,JSON.stringify({commit:head,prior,sourceRun:run,sourceArtifacts,rows,topics:399,browsers:2,viewportChecks:2394,publicationApproved:false,labCertified:false,manualReviewRequired:true},null,2)+'\n',{flag:'wx'});
console.log('Verified 399 reading topics and 2394 viewport checks across both engines.');
