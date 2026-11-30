import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {buildPersistencePlan} from './persistence-release-plan.mjs';
import {projectPersistenceReview} from './persistence-review-projection.mjs';
import {projectionFingerprint} from './forms-query-projection-integrity.mjs';
import {performanceBatchIds,hasPerformanceAdoptionProvenance} from './performance-adoption-provenance.mjs';
import {operationsIds,operationsFinalPaths,operationsRuntimeCommit,operationsRuntimeRun,validateOperationsAdoptionReceipt} from './operations-adoption-provenance.mjs';
const enc=x=>JSON.stringify(x,null,2)+'\n',hash=b=>createHash('sha256').update(b).digest('hex');
export function projectOperations(read,exists,{sourceCommit,qualificationDate,artifacts}){
 const cp=JSON.parse(read('docs/checkpoint.json'));assert.equal(cp.snapshot.publishedLessons,418);assert.equal(cp.snapshot.authoredMdxLessons,417);assert.ok(cp.snapshot.completeModules.includes('12.04')&&!cp.snapshot.completeModules.includes('12.05'));
 for(const id of performanceBatchIds){const meta=JSON.parse(read('src/content/lessons/'+id+'.meta.json'));assert.ok(hasPerformanceAdoptionProvenance(meta,read),'Prior integrated lesson drift '+id);}
 const catalog=JSON.parse(read('data/curriculum.json')),courseModule=buildPersistencePlan(catalog,read).modules.find(m=>m.id==='12.05'),p=projectPersistenceReview(courseModule,catalog,read,exists),writes=new Map(p.writes);
 for(const t of courseModule.topics){
  const id=t.id,slug='persistence-'+id.replaceAll('.','-'),dir='labs/'+slug+'/',metaPath='src/content/lessons/'+id+'.meta.json',articlePath='src/content/lessons/'+id+'.mdx',command='npm run lab:'+slug,sql=t.kind==='sql-contract';
  const meta=JSON.parse(writes.get(metaPath));assert.equal(meta.reviewedAt,'2000-01-01');meta.reviewedAt=null;meta.automatedQualifiedAt=qualificationDate;writes.set(metaPath,enc(meta));
  let article=writes.get(articlePath).replace("import { LearningGoals, LessonStep, Misconception }","import { LearningGoals, LessonStep, Misconception, LabGate }");
  article=article.replace('**It is a draft manuscript, not published course content.**','**Automated-qualified instructor exercise. Independent human editorial and accessibility review remains pending.**');
  assert.match(article,/## Review-only local lab\n[\s\S]*?## Official references/);
  const manual=sql?'For your edited SQL, use the local learner command below and compare the named semantic assertions.':'Instructor observations are from a disposable hosted exercise, not operational certification. Complete the retained manual evidence checklist with your own measurements, and never infer production recovery guarantees.';
  const learner=sql?' To check your own trusted SQL on Linux with Docker and PostgreSQL 17 client tools, copy the starter outside the clean checkout and run the following command: '+String.fromCharCode(96)+'ACADEMY_EXACT_LOCAL=YES bash scripts/qualify-persistence-exact.sh '+id+' --learner /absolute/path/to/your.sql'+String.fromCharCode(96)+'.':'';
  article=article.replace(/## Review-only local lab\n[\s\S]*?## Official references/,()=> '## Guided local lab\n\n**Hosted instructor comparison — not independent learner grading.** Use the dedicated Linux hosted runner with disposable infrastructure. '+manual+learner+' Never use live infrastructure.\n\n<LabGate lessonId="'+id+'" labId="lab.node.'+slug+'" commands={'+JSON.stringify([command])+'} interactive={false} hosted={true} />\n\n## Official references');
  assert.doesNotMatch(article,/NOT PUBLISHED —|detached release rehearsal/);writes.set(articlePath,article);
  const lab=JSON.parse(writes.get(dir+'lab.json'));lab.runtime='postgresql-17-operations-hosted';lab.expected='Execute exact instructor acceptance on isolated infrastructure. Independent learner and operational review remain required.';writes.set(dir+'lab.json',enc(lab));
  writes.set(dir+'solution.test.mjs',"import test from 'node:test';\nimport {runOperationsLab} from '../../scripts/operations-lab-runner.mjs';\ntest('"+id+" disposable Operations instructor acceptance',{timeout:900000},()=>runOperationsLab('"+id+"'));\n");
 }
 const checkpoint={...cp,status:'automated-qualified-release-candidate',updatedAt:qualificationDate,development:{...cp.development,state:'automated-qualified-operations-batch',note:'Eight Operations instructor exercises qualified on disposable PostgreSQL; independent human/operational review remains pending. Not deployed.'},nextMilestone:'Qualify Prisma Setup and Data with independent learner-project evidence.',snapshot:{...cp.snapshot,publishedLessons:426,authoredMdxLessons:425,labFixtures:425,completeModules:[...cp.snapshot.completeModules,'12.05'].sort()}};
 writes.set('docs/checkpoint.json',enc(checkpoint));assert.deepEqual([...writes.keys()].sort(),operationsFinalPaths);
 const files=new Map(operationsFinalPaths.map(path=>[path,writes.get(path)]));
 const receipt={schemaVersion:1,policy:'automated-qualified-human-review-pending',sourceCommit,runtimeCommit:operationsRuntimeCommit,runtimeRun:operationsRuntimeRun,qualificationDate,baseline:418,target:426,lessonIds:operationsIds,artifacts,automatedRuntimePassed:true,humanEditorialReviewed:false,humanAccessibilityReviewed:false,productionDeployed:false,finalProjection:projectionFingerprint(files),files:[...files].map(([path,body])=>({path,sha256:hash(body)}))};
 assert.ok(validateOperationsAdoptionReceipt(receipt));return {writes:files,receipt};
}
