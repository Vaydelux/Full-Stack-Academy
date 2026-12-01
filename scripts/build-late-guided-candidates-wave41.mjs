import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {compile} from '@mdx-js/mdx';
import {topicPlan,topicIds,topicModules} from './late-topic-exercises.mjs';
import {projectGuidedCandidate,hash} from './late-guided-candidate-wave41.mjs';
const [phase,input,out,...extra]=process.argv.slice(2);assert.ok(['P5','P6','P7'].includes(phase)&&input&&out&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');assert.equal(process.env.GITHUB_REPOSITORY,'Vaydelux/Full-Stack-Academy');
const e=JSON.parse(readFileSync(input));assert.equal(e.commit,'6b5cf5dd7012e9eb69b8dc8f8ad6a348c567839a');assert.equal(e.editableLearnerContracts,399);assert.equal(e.artifacts.length,50);assert.equal(e.fullAcceptanceApproved,false);assert.equal(e.publicationApproved,false);assert.equal(e.creditEnabled,false);
const catalog=JSON.parse(readFileSync('data/curriculum.json')),phaseOf=id=>Number(id.slice(0,2))<=18?'P5':Number(id.slice(0,2))<=23?'P6':'P7',modules=topicModules.filter(m=>phaseOf(m)===phase).sort(),rows=[],counts={};assert.equal(modules.length,{P5:15,P6:18,P7:17}[phase]);mkdirSync(out);
for(const mid of modules){const dir=join(out,mid);mkdirSync(dir);const records=[];
 for(const id of topicIds(mid)){const t=e.topics.find(t=>t.id===id),p=topicPlan(id),entry=catalog.lessons.find(l=>l.id===id);assert.ok(t&&entry);assert.equal(t.manuscriptSha256,p.manuscriptSha256);assert.equal(t.source,p.source);for(const f of [...t.files,...t.dependencies])assert.equal(hash(readFileSync(f.path)),f.sha256,'Evidence drift '+f.path);
 const source=readFileSync(t.source,'utf8'),c=projectGuidedCandidate(entry,source,t);const compiled=String(await compile(c.article,{outputFormat:'program',development:false}));assert.ok(compiled.includes('ReadingEditionArticle')&&compiled.includes('OpenResponsePractice'));assert.ok(!compiled.includes('markQuizPassed')&&!compiled.includes('markLessonComplete'));assert.equal(c.review.assessment.questions.length>=2,true);
 const parts=[['lesson.mdx',c.article],['lesson.meta.json',c.meta],['lab.json',c.lab]],files=[];const dest=join(dir,id);mkdirSync(dest);for(const [name,bytes] of parts){writeFileSync(join(dest,name),bytes,{flag:'wx'});files.push({name,sha256:hash(bytes)});}
 const codes=c.review.blockers.map(b=>b.code);for(const code of codes)counts[code]=(counts[code]??0)+1;records.push({id,files,referenceCount:c.review.references.length,questions:c.review.assessment.questions.length,blockers:codes,compiled:true,publicationApproved:false,creditEnabled:false});
 }
 const m={moduleId:mid,phase,topics:records,readyToPromote:false,publicationApproved:false};writeFileSync(join(dir,'module.json'),JSON.stringify(m,null,2)+'\n',{flag:'wx'});rows.push(m);}
const n=rows.reduce((s,m)=>s+m.topics.length,0);assert.equal(n,{P5:119,P6:144,P7:136}[phase]);assert.equal(execFileSync('git',['status','--porcelain=v1','--untracked-files=all'],{encoding:'utf8'}).trim(),'');
const report={schemaVersion:1,phase,commit:process.env.GITHUB_SHA,inventorySource:e.commit,baseline:e.baseline,target:{P5:609,P6:753,P7:889}[phase],modules:rows,compiledCandidates:n,blockers:counts,readyToPromote:0,publicationApproved:false,creditEnabled:false,applicable:false};writeFileSync(join(out,'phase.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({phase,compiledCandidates:n,blockers:counts,readyToPromote:0}));
