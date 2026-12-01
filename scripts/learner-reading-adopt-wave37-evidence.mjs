/** Only authenticated, previously successful reading evidence can prepare this no-credit draft update. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const [out,...extra]=process.argv.slice(2);assert.ok(out&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');assert.equal(process.env.GITHUB_REPOSITORY,'Vaydelux/Full-Stack-Academy');assert.equal(process.env.GITHUB_REF,'refs/heads/qualification/wave27-parallel-acceptance');
const source='62a23bcba186e4b085a1b5d550f67c88a649bd85',baseline='2685a332f1225752826e6a9e87242b3b8734d808',run=46496961134,api='repos/Vaydelux/Full-Stack-Academy/actions',hash=b=>createHash('sha256').update(b).digest('hex'),gh=p=>execFileSync('gh',['api',p],{timeout:120000,maxBuffer:32*1024*1024}),json=p=>JSON.parse(gh(p));
const entries=[
 ['evidence',15414063957,'542920caf877a208ec443553de104ea53d8ec0b7143c620bdf55b3527ab57e3c','wave35-learner-adoption-evidence','learner-evidence.json'],
 ['browser (P5, firefox)',15415900275,'b03ad3e860d738a265b111a5577337764c7d231645196e40d4bcb08fb6815af7','wave35-learner-ui-P5-firefox','browser.json'],
 ['browser (P5, chromium)',15415162644,'014966306fa3324be26d5fb59df244a91ba66bbc628785d4f9f5d2cb7b1a156e','wave35-learner-ui-P5-chromium','browser.json'],
 ['browser (P6, chromium)',15414861766,'d24f98077c40db4dab98d57edf7deecdde292743622de2582311a86ff7ba0732','wave35-learner-ui-P6-chromium','browser.json'],
 ['browser (P6, firefox)',15414468902,'9ea0b2bf4580e6977c3cffed90a99e85a1a5bc40f204ad1411fd9464116d5162','wave35-learner-ui-P6-firefox','browser.json']
];
const meta=json(api+'/runs/'+run);assert.equal(meta.head_sha,source);assert.equal(meta.conclusion,'success');const jobs=json(api+'/runs/'+run+'/jobs?per_page=100').jobs;assert.deepEqual(jobs.map(j=>j.name).sort(),entries.map(x=>x[0]).sort());assert.ok(jobs.every(j=>j.conclusion==='success'&&j.head_sha===source));
mkdirSync(out);const results=[];
for(const [job,id,digest,name,file] of entries){const a=json(api+'/artifacts/'+id);assert.equal(a.name,name);assert.equal(a.expired,false);assert.equal(a.digest,'sha256:'+digest);assert.equal(a.workflow_run.id,run);assert.equal(a.workflow_run.head_sha,source);const zip=gh(api+'/artifacts/'+id+'/zip');assert.equal(hash(zip),digest);const p=join(out,name+'.zip');writeFileSync(p,zip,{flag:'wx'});assert.equal(execFileSync('unzip',['-Z1',p],{encoding:'utf8'}).trim(),file);const bytes=execFileSync('unzip',['-p',p,file],{maxBuffer:8*1024*1024});const report=JSON.parse(bytes);results.push(report);if(job==='evidence')writeFileSync(join(out,file),bytes,{flag:'wx'});}
const e=results[0];assert.equal(e.sourceCommit,source);assert.equal(e.baseline,baseline);assert.equal(e.integratedLessons,490);assert.equal(e.p5LearnerContracts,119);assert.equal(e.p6LearnerContracts,32);assert.equal(e.topics.length,151);assert.equal(e.artifacts.length,19);for(const k of ['publicationApproved','creditEnabled','applicable','humanEditorialReviewed','humanAccessibilityReviewed','fullAcceptanceApproved'])assert.equal(e[k],false);
const phase=t=>/^(15|16|17|18)\./.test(t.id)?'P5':'P6';let total=0;
for(const b of results.slice(1)){assert.equal(b.commit,source);assert.equal(b.baseline,baseline);assert.ok(['P5','P6'].includes(b.phase)&&['chromium','firefox'].includes(b.engine));assert.equal(b.publicationApproved,false);assert.equal(b.creditEnabled,false);const expected=e.topics.filter(t=>phase(t)===b.phase);assert.deepEqual(b.topics.map(t=>t.id),expected.map(t=>t.id));assert.equal(b.viewportChecks,expected.length*3);total+=b.viewportChecks;for(const t of b.topics){assert.equal(t.viewports,3);assert.equal(t.learnerCommandVerified,true);assert.equal(t.manualReviewInteraction,true);assert.equal(t.originalQuestions,expected.find(x=>x.id===t.id).questions.length);assert.equal(t.creditEnabled,false);assert.equal(t.publicationApproved,false);}}
assert.equal(total,906);assert.equal(new Set(results.slice(1).map(b=>b.phase+'-'+b.engine)).size,4);
const receipt={schemaVersion:1,scope:'verified-reading-only-learner-interface',sourceCommit:source,baseline,run,artifacts:entries.map(([job,id,digest,name])=>({job,id,digest:'sha256:'+digest,name})),topics:151,p5:119,p6:32,viewportChecks:906,evidenceSha256:hash(readFileSync(join(out,'learner-evidence.json'))),publicationApproved:false,creditEnabled:false,fullAcceptanceApproved:false,humanEditorialReviewed:false,humanAccessibilityReviewed:false,productionDeployed:false};
writeFileSync(join(out,'reading-receipt.json'),JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify(receipt));
