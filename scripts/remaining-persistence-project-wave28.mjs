/** Construct the remaining 48 lesson adoption shape from actual partial instructor evidence. */
import assert from 'node:assert/strict';
import {buildPersistencePlan} from './persistence-release-plan.mjs';
import {projectPersistenceReview} from './persistence-review-projection.mjs';
import {projectionFingerprint} from './forms-query-projection-integrity.mjs';
import {sourceBinding,suiteFor} from './persistence-review-exercise.mjs';
import {prismaIds,prismaReceiptPath,hasPrismaAdoptionProvenance} from './prisma-adoption-provenance.mjs';
import {remainingModules,remainingIds,remainingFinalPaths,remainingReceiptPath,supplementalIds,evidenceSources,hash,validateRemainingReceipt} from './remaining-persistence-provenance-wave28.mjs';
const enc=x=>JSON.stringify(x,null,2)+'\n';
export function projectRemaining(read,exists,{packets,supplemental,sourceCommit,qualificationDate}){
 const cp=JSON.parse(read('docs/checkpoint.json'));assert.equal(cp.snapshot.publishedLessons,442);assert.equal(cp.snapshot.authoredMdxLessons,441);assert.equal(cp.snapshot.labFixtures,441);
 for(const id of prismaIds)assert.ok(hasPrismaAdoptionProvenance(JSON.parse(read('src/content/lessons/'+id+'.meta.json')),read),'Predecessor drift '+id);
 const catalog=JSON.parse(read('data/curriculum.json')),plan=buildPersistencePlan(catalog,read),writes=new Map(),shared=new Set(['package.json','src/content/lesson-registry.tsx','src/lib/academy/published.ts']);
 const topics=packets.flatMap(p=>{assert.equal(p.sourceCommit,evidenceSources[2].head);assert.equal(p.fullAcceptanceApproved,false);assert.equal(p.publicationApproved,false);return p.topics;}).sort((a,b)=>a.id.localeCompare(b.id));assert.deepEqual(topics.map(t=>t.id),remainingIds);
 assert.deepEqual(supplemental.map(t=>t.id),supplementalIds);for(const t of supplemental){assert.equal(t.sourceDigest,sourceBinding(t.id).sourceDigest);assert.equal(t.fullAcceptanceApproved,false);assert.equal(t.publicationApproved,false);assert.ok(t.checks.length&&t.remaining.length);}
 for(const mid of remainingModules){
  const m=plan.modules.find(x=>x.id===mid),p=projectPersistenceReview(m,catalog,path=>writes.get(path)??read(path),path=>writes.has(path)||exists(path));
  for(const [path,body] of p.writes){assert.ok(!writes.has(path)||shared.has(path));writes.set(path,body);}
  for(const t of m.topics){
   const id=t.id,slug='persistence-'+id.replaceAll('.','-'),dir='labs/'+slug+'/',mp='src/content/lessons/'+id+'.meta.json',ap='src/content/lessons/'+id+'.mdx',command='npm run lab:'+slug,receipt=topics.find(x=>x.id===id);
   assert.deepEqual(receipt.sourceBindings,t.bindings);assert.equal(receipt.sourceDigest,sourceBinding(id).sourceDigest);assert.equal(receipt.suite,suiteFor(id));assert.equal(receipt.partialSuitePassed,true);assert.equal(receipt.fullAcceptanceApproved,false);assert.ok(receipt.observedChecks.length&&receipt.remaining.length);
   const meta=JSON.parse(writes.get(mp));assert.equal(meta.reviewedAt,'2000-01-01');meta.reviewedAt=null;meta.automatedQualifiedAt=qualificationDate;writes.set(mp,enc(meta));
   let body=writes.get(ap).replace("import { LearningGoals, LessonStep, Misconception }","import { LearningGoals, LessonStep, Misconception, LabGate }").replace('**It is a draft manuscript, not published course content.**','**Automated-qualified instructor exercise. Independent human editorial and accessibility review remains pending.**');
   assert.match(body,/## Review-only local lab\n[\s\S]*?## Official references/);
   body=body.replace(/## Review-only local lab\n[\s\S]*?## Official references/,()=> '## Guided local lab\n\n**Hosted instructor comparison — not independent learner grading.** This exercise reproduces the source-bound '+receipt.suite+' suite on disposable local infrastructure. The retained acceptance document identifies additional operational, independent learner and human review requirements. Never use live infrastructure.\n\n<LabGate lessonId="'+id+'" labId="lab.node.'+slug+'" commands={'+JSON.stringify([command])+'} interactive={false} hosted={true} />\n\n## Official references');
   writes.set(ap,body);const lab=JSON.parse(writes.get(dir+'lab.json'));lab.runtime='persistence-remaining-disposable-hosted';lab.expected='Run the exact isolated instructor suite. Partial runtime acceptance is not independent learner grading or production approval.';writes.set(dir+'lab.json',enc(lab));
   writes.set(dir+'solution.test.mjs',"import test from 'node:test';\nimport {runRemainingLab} from '../../scripts/remaining-persistence-lab-wave28.mjs';\ntest('"+id+" disposable instructor acceptance',{timeout:2400000},()=>runRemainingLab('"+id+"'));\n");
  }
 }
 const ts=JSON.parse(read('tsconfig.json'));for(const id of remainingIds){const pattern='labs/persistence-'+id.replaceAll('.','-')+'/**/*';assert.ok(!ts.exclude.includes(pattern));ts.exclude.push(pattern);}writes.set('tsconfig.json',enc(ts));
 const next={...cp,status:'automated-qualified-release-candidate',updatedAt:qualificationDate,development:{...cp.development,state:'automated-qualified-persistence',note:'64 P4 instructor exercises have source-bound partial runtime evidence. Independent acceptance, editorial and accessibility review remain pending. Not deployed.'},nextMilestone:'Complete final persistence adoption gates; independently qualify P5–P7.',snapshot:{...cp.snapshot,publishedLessons:490,authoredMdxLessons:489,labFixtures:489,completeModules:[...cp.snapshot.completeModules,...remainingModules].sort()}};writes.set('docs/checkpoint.json',enc(next));assert.deepEqual([...writes.keys()].sort(),remainingFinalPaths);
 const files=new Map(remainingFinalPaths.map(p=>[p,writes.get(p)])),receipt={schemaVersion:1,policy:'automated-qualified-human-review-pending',sourceCommit,qualificationDate,baseline:442,target:490,evidenceSources,predecessorReceiptSha256:hash(read(prismaReceiptPath)),lessonIds:remainingIds,topics:topics.map(t=>({id:t.id,sourceDigest:t.sourceDigest,receiptSha256:t.receiptSha256,remaining:t.remaining,partialSuitePassed:true,fullAcceptanceApproved:false})),supplemental:supplemental.map(t=>({id:t.id,sourceDigest:t.sourceDigest,logSha256:t.logSha256,checks:t.checks,remaining:t.remaining,fullAcceptanceApproved:false})),automatedRuntimePassed:true,humanEditorialReviewed:false,humanAccessibilityReviewed:false,fullAcceptanceApproved:false,productionDeployed:false,finalProjection:projectionFingerprint(files),files:[...files].map(([path,body])=>({path,sha256:hash(body)}))};assert.ok(validateRemainingReceipt(receipt));return {writes:files,receipt};
}
