/** Reconcile immutable historical artifacts, never activate curriculum. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,lstatSync} from 'node:fs';
import {join,posix} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {topicPlan,topicModules,topicIds} from './late-topic-exercises.mjs';
const [phase,out,...extra]=process.argv.slice(2);assert.ok(['P5','P6','P7'].includes(phase)&&out&&!extra.length);
assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.GITHUB_REPOSITORY,'Vaydelux/Full-Stack-Academy');assert.equal(process.env.RUNNER_OS,'Linux');
const git=(...a)=>execFileSync('git',a,{encoding:'utf8'}).trim(),hash=b=>createHash('sha256').update(b).digest('hex');assert.equal(git('rev-parse','HEAD'),process.env.GITHUB_SHA);assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');
const config=JSON.parse(readFileSync('docs/qualification-wave47-artifacts.json')),api='repos/Vaydelux/Full-Stack-Academy/actions',gh=p=>execFileSync('gh',['api',p],{timeout:120000,maxBuffer:64*1024*1024}),json=p=>JSON.parse(gh(p));
const phaseOf=id=>Number(id.slice(0,2))<=18?'P5':Number(id.slice(0,2))<=23?'P6':'P7',ids=topicModules.flatMap(topicIds).filter(id=>phaseOf(id)===phase).sort(),counts={P5:[119,609],P6:[144,753],P7:[136,889]},[count,target]=counts[phase],artifacts=[];
assert.equal(ids.length,count);assert.equal(config.runs.length,7);assert.equal(config.runs.reduce((n,g)=>n+g.artifacts.length,0),65);
function selected(a){return a.name.includes('projection-'+phase+'-')||a.name.endsWith('inventory-'+phase)||a.name.startsWith('wave45-alignment-supplement-')&&phaseOf(a.name.slice(-8))===phase||a.name.startsWith('wave45-react-alignment-')&&phase==='P6'||a.name.startsWith('wave46-alignment-')&&phaseOf(a.name.slice(-8))===phase||a.name.startsWith('wave47-')&&phaseOf(a.name.slice(-8))===phase||a.name==='wave43-topic-reference-review-314';}
const reports=new Map();
for(const group of config.runs){
 const run=json(api+'/runs/'+group.run),jobs=json(api+'/runs/'+group.run+'/jobs?per_page=100').jobs;
 assert.equal(run.head_sha,group.head);assert.equal(run.conclusion,group.conclusion);assert.ok(jobs.every(j=>j.head_sha===group.head&&j.status==='completed'));
 if(group.conclusion==='success')assert.ok(jobs.every(j=>j.conclusion==='success'));else {assert.equal(jobs.length,8);assert.deepEqual(jobs.filter(j=>j.conclusion!=='success').map(j=>j.name),['learner (19.02.08)']);}
 for(const a of group.artifacts.filter(selected)){
  const remote=json(api+'/artifacts/'+a.id);assert.equal(remote.name,a.name);assert.equal(remote.digest,a.digest);assert.equal(remote.expired,false);assert.equal(remote.workflow_run.id,group.run);assert.equal(remote.workflow_run.head_sha,group.head);
  if(group.conclusion==='failure')assert.ok(jobs.some(j=>j.name==='learner ('+a.name.slice(-8)+')'&&j.conclusion==='success'));
  const zip=gh(api+'/artifacts/'+a.id+'/zip');assert.equal('sha256:'+hash(zip),a.digest);
  const root=join(out,String(a.id)),archive=root+'.zip';mkdirSync(root,{recursive:true});writeFileSync(archive,zip,{flag:'wx'});
  const paths=execFileSync('unzip',['-Z1',archive],{encoding:'utf8',maxBuffer:8*1024*1024}).trim().split('\n');assert.equal(new Set(paths).size,paths.length);
  for(const path of paths){const clean=path.replace(/\/$/,'');assert.ok(clean&&clean===posix.normalize(clean)&&!clean.startsWith('/')&&!clean.split('/').includes('..')&&!clean.includes('\\')&&/^[a-zA-Z0-9_./-]+$/.test(clean),'unsafe archive path '+path);}
  // Exact pinned archive digest verified above; extract only into disposable directory.
  execFileSync('unzip',['-q',archive,'-d',root],{timeout:120000});
  const read=p=>{assert.ok(paths.includes(p),p);const f=join(root,p),s=lstatSync(f);assert.ok(s.isFile()&&!s.isSymbolicLink());return readFileSync(f);};
  const find=name=>{const found=paths.filter(p=>p===name||p.endsWith('/'+name));assert.equal(found.length,1,name);return found[0];};
  const obj=name=>JSON.parse(read(find(name)));
  if(a.name.includes('projection-')){
   const p=obj('projection.json'),b=obj('browser.json');assert.equal(p.commit,group.head);assert.equal(b.commit,group.head);assert.equal(p.baseline,'532a02ec2d63882117aad520bac7f89f9336f36b');assert.equal(b.baseline,p.baseline);assert.equal(p.phase,phase);assert.equal(b.phase,phase);assert.equal(b.engine,a.name.split('-').at(-1));assert.equal(p.projectedLessons,target);assert.equal(b.projectedLessons,target);assert.equal(p.actualIntegratedLessons,490);assert.equal(b.actualIntegratedLessons,490);assert.equal(p.applicable,false);assert.equal(p.provenanceExpectedToReject,true);assert.deepEqual(b.topics.map(t=>t.id).sort(),ids);assert.equal(b.viewportChecks,count*3);
   for(const x of b.topics){assert.equal(x.viewports,3);for(const k of ['threeGuidedSteps','assessmentPreview','progressUnchanged','noindex'])assert.equal(x[k],true);assert.equal(x.creditEnabled,false);}
   const prefix=find('projection.json').slice(0,-'projection.json'.length)+'proposed-files/';assert.equal(new Set(p.assets.map(x=>x.path)).size,p.assets.length);for(const x of p.assets)assert.equal(hash(read(prefix+x.path)),x.sha256,x.path);
   for(const x of [p,b]){assert.equal(x.publicationApproved,false);assert.equal(x.creditEnabled,false);}
   reports.set(a.name,{projection:p,browser:b});
  }else if(a.name.includes('inventory-'))reports.set(a.name,obj('inventory.json'));
  else if(a.name.includes('supplement-')||a.name.startsWith('wave46-alignment-')||a.name.startsWith('wave47-'))reports.set(a.name,obj('acceptance.json'));
  else if(a.name.includes('react-alignment-'))reports.set(a.name,obj('learner.json'));
  else reports.set(a.name,obj('references.json'));
  artifacts.push({run:group.run,head:group.head,...a});
 }
}
const inventory=reports.get('wave45-alignment-inventory-'+phase),refs=reports.get('wave43-topic-reference-review-314'),chromium=reports.get('wave44-projection-'+phase+'-chromium'),firefox=reports.get('wave44-projection-'+phase+'-firefox');assert.ok(inventory&&refs&&chromium&&firefox);
assert.equal(inventory.commit,config.runs[1].head);assert.equal(inventory.phase,phase);assert.equal(inventory.semanticAlignmentApproved,0);assert.equal(inventory.publicationApproved,false);assert.deepEqual(inventory.topics.map(x=>x.id).sort(),ids);
assert.equal(refs.commit,config.runs[3].head);assert.equal(refs.topics,314);assert.equal(refs.approvedReferences,0);assert.equal(refs.publicationApproved,false);const referenceRows=refs.phases.flatMap(p=>p.rows);assert.equal(referenceRows.length,314);assert.equal(new Set(referenceRows.map(x=>x.id)).size,314);
const expectedCumulative=topicModules.flatMap(topicIds).filter(id=>Number(id.slice(0,2))<={P5:18,P6:23,P7:27}[phase]).sort();
for(const p of [chromium.projection,firefox.projection])assert.deepEqual(p.topics.map(x=>x.id).sort(),expectedCumulative);
const verifyFile=f=>assert.equal(hash(readFileSync(f.path)),f.sha256,'Current source drift: '+f.path);
const receipts=new Map(),newReceipts=new Map(),wave47=new Map();for(const [name,x] of reports){
 if(name.includes('supplement-')){assert.equal(x.commit,config.runs[1].head);assert.equal(x.starterRejected,true);assert.equal(x.solutionPassed,true);assert.equal(x.semanticAlignmentApproved,false);assert.equal(x.publicationApproved,false);assert.equal(x.creditEnabled,false);assert.equal(x.manuscriptSha256,topicPlan(x.id).manuscriptSha256);x.files.forEach(verifyFile);assert.equal(x.observations.starter.exit,1);assert.equal(x.observations.solution.exit,0);receipts.set(x.id,{name,commit:x.commit});}
 if(name.startsWith('wave46-alignment-')){assert.equal(x.commit,config.runs[4].head);assert.equal(name.slice(-8),x.id);assert.equal(x.starterRejected,true);assert.equal(x.solutionPassed,true);assert.equal(x.semanticAlignmentApproved,false);assert.equal(x.publicationApproved,false);assert.equal(x.creditEnabled,false);assert.equal(x.manuscriptSha256,topicPlan(x.id).manuscriptSha256);x.files.forEach(verifyFile);assert.equal(x.observations.starter.exit,1);assert.equal(x.observations.solution.exit,0);assert.ok(!newReceipts.has(x.id));newReceipts.set(x.id,{name,commit:x.commit});}
 if(name.startsWith('wave47-')){const hosted=name.startsWith('wave47-specialized-');assert.equal(x.commit,config.runs[hosted?6:5].head);assert.equal(name.slice(-8),x.id);assert.equal(x.starterRejected,true);assert.equal(x.solutionPassed,true);assert.equal(x.semanticAlignmentApproved,false);assert.equal(x.publicationApproved,false);assert.equal(x.creditEnabled,false);assert.equal(x.manuscriptSha256,topicPlan(x.id).manuscriptSha256);x.files.forEach(verifyFile);assert.equal(x.observations.starter.exit,1);assert.equal(x.observations.solution.exit,0);assert.ok(!wave47.has(x.id));wave47.set(x.id,{name,commit:x.commit,hosted});}
 if(name.includes('react-alignment-')){assert.equal(x.commit,config.runs[2].head);assert.equal(x.topics.length,1);assert.equal(x.publicationApproved,false);const t=x.topics[0];assert.equal(name.slice(-8),t.id);assert.equal(t.starterRejected,true);assert.equal(t.solutionPassed,true);assert.equal(t.manuscriptSha256,topicPlan(t.id).manuscriptSha256);[...t.files,...t.dependencies].forEach(verifyFile);assert.equal(t.observed.starter.exit,1);assert.equal(t.observed.solution.exit,0);receipts.set(t.id,{name,commit:x.commit});}
}
const latest=['examples/late-alignment-wave47/manifest.json','examples/late-specialized-wave47/manifest.json'].flatMap(p=>JSON.parse(readFileSync(p)).topics);assert.equal(latest.length,30);assert.equal(new Set(latest.map(x=>x.id)).size,30);
const expanded=JSON.parse(readFileSync('examples/late-alignment-wave46/manifest.json')).topics,rows=[];
for(const id of ids){
 const p=topicPlan(id),row=inventory.topics.find(x=>x.id===id),c=chromium.projection.topics.find(x=>x.id===id),f=firefox.projection.topics.find(x=>x.id===id),ref=referenceRows.find(x=>x.id===id);assert.equal(row.manuscriptSha256,p.manuscriptSha256);assert.equal(row.sourceExercise.sha256,p.exerciseSha256);[row.manuscript,...row.learner.files,...row.learner.dependencies].forEach(verifyFile);
 assert.equal(c.sourceSha256,p.manuscriptSha256);assert.equal(f.sourceSha256,p.manuscriptSha256);for(const key of ['articleSha256','metaSha256','labSha256','revision'])assert.equal(c[key],f[key],id+' cross-browser projection drift '+key);
 for(const x of [c,f]){assert.equal(x.publicationApproved,false);assert.equal(x.referenceApproved,false);assert.equal(x.creditEnabled,false);assert.equal(x.applicable,false);}
 if(ref){assert.equal(ref.manuscriptSha256,p.manuscriptSha256);assert.equal(ref.publicationApproved,false);assert.equal(ref.referenceReview.reviewer,null);}
 rows.push({id,manuscriptSha256:p.manuscriptSha256,projection:{articleSha256:c.articleSha256,metaSha256:c.metaSha256,labSha256:c.labSha256,revision:c.revision,chromium:true,firefox:true},referenceProposal:ref?{directReachable:ref.proposalReachable,alternatives:ref.reachableAlternative,approved:false}:null,priorSupplementReceipt:receipts.get(id)??null,newSupplement:expanded.find(t=>t.id===id)??null,newSupplementReceipt:newReceipts.get(id)??null,wave47Supplement:latest.find(t=>t.id===id)??null,wave47Receipt:wave47.get(id)??null,semanticAlignmentApproved:false,independentReview:false,publicationApproved:false,creditEnabled:false});
}
assert.equal(receipts.size,{P5:1,P6:9,P7:1}[phase]);assert.equal(newReceipts.size,{P5:6,P6:4,P7:4}[phase]);assert.deepEqual([...newReceipts.keys()].sort(),expanded.filter(t=>phaseOf(t.id)===phase).map(t=>t.id).sort());assert.deepEqual([...wave47.keys()].sort(),latest.filter(t=>phaseOf(t.id)===phase).map(t=>t.id).sort());assert.equal(wave47.size,{P5:12,P6:10,P7:8}[phase]);assert.equal(new Set([...receipts.keys(),...newReceipts.keys(),...wave47.keys()]).size,receipts.size+newReceipts.size+wave47.size);assert.equal(rows.filter(x=>x.referenceProposal).length,{P5:35,P6:144,P7:135}[phase]);assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');
writeFileSync(join(out,'evidence.json'),JSON.stringify({commit:process.env.GITHUB_SHA,phase,topics:rows,artifacts,projectionTarget:target,observations:count*6,priorSupplements:receipts.size,newSupplements:newReceipts.size,wave47Supplements:wave47.size,totalSupplementReceipts:receipts.size+newReceipts.size+wave47.size,referenceProposals:rows.filter(x=>x.referenceProposal).length,semanticAlignmentApproved:0,publicationApproved:false,creditEnabled:false},null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({phase,topics:rows.length,artifacts:artifacts.length,observations:count*6,priorSupplements:receipts.size,newSupplements:newReceipts.size,wave47Supplements:wave47.size,totalSupplementReceipts:receipts.size+newReceipts.size+wave47.size,publicationApproved:false}));
