import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {buildPersistencePlan} from './persistence-release-plan.mjs';
import {projectPersistenceReview} from './persistence-review-projection.mjs';
import {projectionFingerprint} from './forms-query-projection-integrity.mjs';
import {prismaIds,finalPaths,validatePrismaReceipt,prismaEvidenceCommit,prismaEvidenceRun} from './prisma-adoption-provenance.mjs';
import {operationsIds,hasOperationsAdoptionProvenance} from './operations-adoption-provenance.mjs';
import {performanceBatchIds,hasPerformanceAdoptionProvenance} from './performance-adoption-provenance.mjs';
const enc=x=>JSON.stringify(x,null,2)+'\n',sha=x=>createHash('sha256').update(x).digest('hex');
export function projectPrisma(read,exists,{evidence,transport,evidenceSha256,transportSha256,sourceCommit,qualificationDate}){
 const cp=JSON.parse(read('docs/checkpoint.json'));assert.equal(cp.snapshot.publishedLessons,426);assert.equal(cp.snapshot.authoredMdxLessons,425);assert.equal(cp.snapshot.labFixtures,425);
 for(const [ids,verify] of [[operationsIds,hasOperationsAdoptionProvenance],[performanceBatchIds,hasPerformanceAdoptionProvenance]])for(const id of ids)assert.ok(verify(JSON.parse(read('src/content/lessons/'+id+'.meta.json')),read));
 assert.equal(evidence.sourceCommit,sourceCommit);assert.equal(evidence.evidenceCommit,prismaEvidenceCommit);assert.equal(evidence.evidenceRun,prismaEvidenceRun);assert.deepEqual(evidence.modules,['13.01','13.02']);assert.deepEqual(evidence.topics.map(t=>t.id),prismaIds);assert.equal(evidence.supplemental.length,13);assert.equal(evidence.fullAcceptanceApproved,false);
 assert.equal(transport.commit,sourceCommit);assert.equal(transport.id,'13.01.04');assert.equal(transport.tlsVerified,true);assert.equal(transport.untrustedCertificateRejected,true);assert.equal(transport.concurrentPoolPassed,true);assert.equal(transport.readOnlyRole,true);assert.equal(transport.sourceDigest,evidence.topics.find(t=>t.id===transport.id).sourceDigest);assert.ok(Number.isInteger(transport.connections)&&transport.connections>=2&&transport.connections<=10);assert.equal(transport.publicationApproved,false);
 const catalog=JSON.parse(read('data/curriculum.json')),plan=buildPersistencePlan(catalog,read),writes=new Map(),shared=new Set(['package.json','src/content/lesson-registry.tsx','src/lib/academy/published.ts']);
 for(const mid of ['13.01','13.02']){
  const m=plan.modules.find(x=>x.id===mid),p=projectPersistenceReview(m,catalog,path=>writes.get(path)??read(path),path=>writes.has(path)||exists(path));
  for(const [path,body] of p.writes){assert.ok(!writes.has(path)||shared.has(path));writes.set(path,body);}
  for(const t of m.topics){
   const id=t.id,slug='persistence-'+id.replaceAll('.','-'),dir='labs/'+slug+'/',mp='src/content/lessons/'+id+'.meta.json',ap='src/content/lessons/'+id+'.mdx',command='npm run lab:'+slug,receipt=evidence.topics.find(x=>x.id===id);
   assert.deepEqual(receipt.sourceBindings,t.bindings);assert.equal(receipt.partialSuitePassed,true);assert.equal(receipt.fullAcceptanceApproved,false);
   const meta=JSON.parse(writes.get(mp));assert.equal(meta.reviewedAt,'2000-01-01');meta.reviewedAt=null;meta.automatedQualifiedAt=qualificationDate;writes.set(mp,enc(meta));
   let body=writes.get(ap).replace("import { LearningGoals, LessonStep, Misconception }","import { LearningGoals, LessonStep, Misconception, LabGate }").replace('**It is a draft manuscript, not published course content.**','**Automated-qualified instructor exercise. Independent human editorial and accessibility review remains pending.**');
   assert.match(body,/## Review-only local lab\n[\s\S]*?## Official references/);
   const learner=mid==='13.02'?' To test a trusted edited TypeScript solution on isolated Linux with Docker, use '+String.fromCharCode(96)+'ACADEMY_PRISMA_LEARNER_LOCAL=YES bash scripts/qualify-prisma-topic-data.sh --learner '+id+' /absolute/path/to/solution.ts'+String.fromCharCode(96)+'.':' Complete the retained acceptance document and record your own operational observations.';
   body=body.replace(/## Review-only local lab\n[\s\S]*?## Official references/,()=> '## Guided local lab\n\n**Hosted instructor comparison — not independent learner grading.** Run on the dedicated disposable Linux runner. Independent acceptance and human review are still required.'+learner+' Never use live infrastructure.\n\n<LabGate lessonId="'+id+'" labId="lab.node.'+slug+'" commands={'+JSON.stringify([command])+'} interactive={false} hosted={true} />\n\n## Official references');
   writes.set(ap,body);const lab=JSON.parse(writes.get(dir+'lab.json'));lab.runtime='prisma-7-disposable-hosted';lab.expected='Execute the isolated instructor comparison. Independent learner, operational and human review remain required.';writes.set(dir+'lab.json',enc(lab));
   writes.set(dir+'solution.test.mjs',"import test from 'node:test';\nimport {runPrismaLab} from '../../scripts/prisma-adoption-lab-runner.mjs';\ntest('"+id+" disposable instructor acceptance',{timeout:900000},()=>runPrismaLab('"+id+"'));\n");
  }
 }
 const ts=JSON.parse(read('tsconfig.json'));for(const id of prismaIds){const pattern='labs/persistence-'+id.replaceAll('.','-')+'/**/*';assert.ok(!ts.exclude.includes(pattern));ts.exclude.push(pattern);}writes.set('tsconfig.json',enc(ts));
 const next={...cp,status:'automated-qualified-release-candidate',updatedAt:qualificationDate,development:{...cp.development,state:'automated-qualified-prisma-setup-data',note:'16 Prisma instructor exercises qualified on isolated infrastructure; independent learner, editorial and accessibility review remains pending. Not deployed.'},nextMilestone:'Qualify Prisma Advanced and Integration plus Supabase acceptance obligations.',snapshot:{...cp.snapshot,publishedLessons:442,authoredMdxLessons:441,labFixtures:441,completeModules:[...cp.snapshot.completeModules,'13.01','13.02'].sort()}};writes.set('docs/checkpoint.json',enc(next));assert.deepEqual([...writes.keys()].sort(),finalPaths);
 const files=new Map(finalPaths.map(p=>[p,writes.get(p)])),receipt={schemaVersion:1,policy:'automated-qualified-human-review-pending',sourceCommit,qualificationDate,baseline:426,target:442,evidenceCommit:prismaEvidenceCommit,evidenceRun:prismaEvidenceRun,lessonIds:prismaIds,artifacts:evidence.artifacts,topics:evidence.topics.map(t=>({id:t.id,remaining:t.remaining,receiptSha256:t.receiptSha256})),evidenceSha256,transportSha256,automatedRuntimePassed:true,humanEditorialReviewed:false,humanAccessibilityReviewed:false,fullAcceptanceApproved:false,productionDeployed:false,finalProjection:projectionFingerprint(files),files:[...files].map(([path,body])=>({path,sha256:sha(body)}))};assert.ok(validatePrismaReceipt(receipt));return {writes:files,receipt};
}
