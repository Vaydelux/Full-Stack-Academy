/** Entire persistence track projection. Detached review only, no credit or release. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync,mkdirSync,realpathSync,readdirSync} from 'node:fs';
import {join,dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {operationsIds,hasOperationsAdoptionProvenance} from './operations-adoption-provenance.mjs';
import {performanceBatchIds,hasPerformanceAdoptionProvenance} from './performance-adoption-provenance.mjs';
import {buildPersistencePlan} from './persistence-release-plan.mjs';
import {projectPersistenceReview} from './persistence-review-projection.mjs';
import {suiteFor,suites} from './persistence-review-exercise.mjs';
import {projectionFingerprint,verifyProjectionOnDisk} from './forms-query-projection-integrity.mjs';
import {assertP1Checkout,markP1ReviewFixture} from './p1-publication-review.mjs';
export const extraModules=Object.freeze(['13.01','13.02','13.03','13.04','14.01','14.02','14.03','14.04']);
export const extraIds=Object.freeze(extraModules.flatMap(m=>Array.from({length:8},(_,i)=>m+'.0'+(i+1))));
export const allModules=extraModules,allIds=extraIds;
export const extraSuites=Object.freeze(Object.keys(suites).filter(s=>suites[s].some(id=>extraIds.includes(id))).sort());
const route='src/app/learn/[lessonId]/page.tsx',sitemap='src/app/sitemap.ts',hash=b=>createHash('sha256').update(b).digest('hex'),enc=x=>JSON.stringify(x,null,2)+'\n';
const once=(source,old,next)=>{assert.equal(source.split(old).length,2,'Projection marker drift: '+old);return source.replace(old,()=>next);};
export function project64(read,exists){
 const cp=JSON.parse(read('docs/checkpoint.json'));assert.equal(cp.snapshot.publishedLessons,426);assert.equal(cp.snapshot.authoredMdxLessons,425);assert.equal(cp.snapshot.labFixtures,425);
 assert.ok(cp.snapshot.completeModules.includes('12.05'));
 for(const [ids,verify] of [[performanceBatchIds,hasPerformanceAdoptionProvenance],[operationsIds,hasOperationsAdoptionProvenance]])for(const id of ids)assert.ok(verify(JSON.parse(read('src/content/lessons/'+id+'.meta.json')),read),'Integrated evidence drift '+id);
 const writes=new Map(),records=[];
 const catalog=JSON.parse(read('data/curriculum.json')),plan=buildPersistencePlan(catalog,read),shared=new Set(['package.json','src/content/lesson-registry.tsx','src/lib/academy/published.ts']);
 for(const mid of extraModules){
  const m=plan.modules.find(x=>x.id===mid);assert.ok(m);
  const p=projectPersistenceReview(m,catalog,path=>writes.get(path)??read(path),path=>writes.has(path)||exists(path));
  for(const [path,body] of p.writes){assert.ok(!writes.has(path)||shared.has(path));writes.set(path,body);}
  for(const t of m.topics){
   const slug='persistence-'+t.id.replaceAll('.','-'),dir='labs/'+slug+'/',metaPath='src/content/lessons/'+t.id+'.meta.json',articlePath='src/content/lessons/'+t.id+'.mdx',command='npm run lab:'+slug,suite=suiteFor(t.id);
   assert.ok(extraSuites.includes(suite));
   const meta=JSON.parse(writes.get(metaPath));assert.equal(meta.reviewedAt,'2000-01-01');meta.reviewedAt=null;writes.set(metaPath,enc(meta));
   let article=once(writes.get(articlePath),"import { LearningGoals, LessonStep, Misconception }","import { LearningGoals, LessonStep, Misconception, LabGate }");
   assert.match(article,/## Review-only local lab\n[\s\S]*?## Official references/);
   article=article.replace(/## Review-only local lab\n[\s\S]*?## Official references/,()=> '## Candidate instructor acceptance\n\n**NOT PUBLISHED — detached candidate only.** This command checks a topic-specific partial runtime receipt from the isolated hosted '+suite+' suite. It is not independent grading or full topic acceptance. Reproduce the instructor and starter behavior, then complete the remaining obligations in the retained acceptance document. Never use live infrastructure.\n\n<LabGate lessonId="'+t.id+'" labId="lab.node.'+slug+'" commands={'+JSON.stringify([command])+'} interactive={false} candidate={true} />\n\n## Official references');
   writes.set(articlePath,article);
   const lab=JSON.parse(writes.get(dir+'lab.json'));lab.runtime='persistence-64-detached-suite';lab.expected='Validate fresh topic-specific partial instructor evidence from the allowlisted disposable suite; independent acceptance remains required.';writes.set(dir+'lab.json',enc(lab));
   writes.set(dir+'solution.test.mjs',"import test from 'node:test';\nimport {checkSuiteTopic} from '../../scripts/persistence-64-suite.mjs';\ntest('"+t.id+" source-bound partial suite receipt',()=>checkSuiteTopic('"+t.id+"'));\n");
   records.push({id:t.id,kind:t.kind,sourceBindings:t.bindings,sourceFingerprint:m.fingerprint,command,editable:false,evidenceScope:'partial-suite',suite,publicationApproved:false});
  }
 }
 assert.deepEqual(records.map(r=>r.id),allIds);assert.equal(writes.size,451);
 for(const id of allIds){const meta=JSON.parse(writes.get('src/content/lessons/'+id+'.meta.json'));for(const dep of meta.prerequisites)assert.ok(allIds.includes(dep)||exists('src/content/lessons/'+dep+'.meta.json'),'Prerequisite not integrated: '+dep);}
 let body=read(route);
 body=once(body,"import { LessonArticle } from '@/content/lesson-registry';","import { LessonArticle } from '@/content/lesson-registry';\nimport { DraftLessonScope } from '@/components/course/DraftLessonScope';\nconst candidateIds = new Set("+JSON.stringify(allIds)+");");
 body=once(body,'robots: { index: Boolean(authored || mdxMeta), follow: true },','robots: { index: !candidateIds.has(lessonId) && Boolean(authored || mdxMeta), follow: true },');
 body=once(body,'alternates: (authored || mdxMeta) && getPublicOrigin()','alternates: !candidateIds.has(lessonId) && (authored || mdxMeta) && getPublicOrigin()');
 body=once(body,'const localRubric = mdxMeta ? lessonRubric(lessonId) : undefined;','const localRubric = mdxMeta && !candidateIds.has(lessonId) ? lessonRubric(lessonId) : undefined;');
 body=once(body,"mdxMeta.reviewedAt === null ? 'Automated-qualified · Human review pending'","candidateIds.has(lessonId) ? 'Detached candidate · Not published' : mdxMeta.reviewedAt === null ? 'Automated-qualified · Human review pending'");
 body=once(body,'{mdxMeta.reviewedAt === null &&','{!candidateIds.has(lessonId) && mdxMeta.reviewedAt === null &&');
 body=once(body,'<LessonArticle lessonId={lessonId} />','{candidateIds.has(lessonId) ? <DraftLessonScope><LessonArticle lessonId={lessonId} /></DraftLessonScope> : <LessonArticle lessonId={lessonId} />}');
 writes.set(route,body);
 writes.set(sitemap,once(read(sitemap),'...PUBLISHED_LESSON_IDS.map((id)','...PUBLISHED_LESSON_IDS.filter(id => !'+JSON.stringify(allIds)+'.includes(id)).map((id)'));
 const blocks='src/components/course/LessonBlocks.tsx';let gate=read(blocks);
 gate=once(gate,'hosted = false }: { lessonId: string; labId: string; commands: string[]; interactive?: boolean; hosted?: boolean }','hosted = false, candidate = false }: { lessonId: string; labId: string; commands: string[]; interactive?: boolean; hosted?: boolean; candidate?: boolean }');
 gate=once(gate,"{hosted ? 'Hosted instructor acceptance'","{candidate ? 'Candidate lab — instructor acceptance' : hosted ? 'Hosted instructor acceptance'");
 gate=once(gate,"{hosted ? 'Instructor acceptance is not independent learner grading","{candidate ? 'Candidate only: no course credit or publication approval.' : hosted ? 'Instructor acceptance is not independent learner grading");
 writes.set(blocks,gate);
 const ts=JSON.parse(read('tsconfig.json'));for(const id of extraIds){const pattern='labs/persistence-'+id.replaceAll('.','-')+'/**/*';assert.ok(!ts.exclude.includes(pattern));ts.exclude.push(pattern);}writes.set('tsconfig.json',enc(ts));
 const checkpoint=markP1ReviewFixture(cp,'64 persistence topics');checkpoint.snapshot={...cp.snapshot,publishedLessons:490,authoredMdxLessons:489,labFixtures:489,completeModules:[...cp.snapshot.completeModules,...allModules].sort()};writes.set('docs/checkpoint.json',enc(checkpoint));
 assert.equal(writes.size,456);
 const regular=new Map([...writes].filter(([path])=>path!==route));
 return {writes,regular,records,projection:{...projectionFingerprint(regular),reviewRouteSha256:hash(writes.get(route)),totalFiles:writes.size},publicationApproved:false};
}
function context(root,env=process.env){
 assert.equal(env.GITHUB_ACTIONS,'true');assert.equal(env.RUNNER_OS,'Linux');assert.equal(env.ACADEMY_PERSISTENCE_64,'YES');assert.equal(process.version,'v24.11.1');
 const source=realpathSync(env.ACADEMY_PERSISTENCE_64_SOURCE);assert.notEqual(source,realpathSync(root));const head=assertP1Checkout(source,{expectedHead:env.GITHUB_SHA});
 const f=project64(p=>readFileSync(join(source,p),'utf8'),p=>existsSync(join(source,p)));
 return {source,head,target:490,topics:allIds,modules:allModules,...f};
}
export function verify64(root,env=process.env){
 const f=context(root,env),read=p=>readFileSync(join(root,p),'utf8');assertP1Checkout(root,{reviewOnly:true,expectedHead:f.head,allowedChanges:new Set(f.writes.keys())});verifyProjectionOnDisk(f.regular,read);assert.equal(read(route),f.writes.get(route));
 assert.equal(readdirSync(join(root,'src/content/lessons')).filter(n=>n.endsWith('.meta.json')).length,489);
 assert.equal(readdirSync(join(root,'labs')).filter(n=>existsSync(join(root,'labs',n,'lab.json'))).length,489);return f;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=realpathSync(fileURLToPath(new URL('../',import.meta.url)));assert.equal(process.argv.length,2);
 const f=context(root);assertP1Checkout(root,{reviewOnly:true,expectedHead:f.head});for(const [path,body] of f.writes){const file=join(root,path);mkdirSync(dirname(file),{recursive:true});writeFileSync(file,body);}
 verify64(root);writeFileSync(join(process.env.RUNNER_TEMP,'candidate64.json'),enc({commit:f.head,baseline:426,target:490,modules:allModules,topics:allIds,records:f.records,projection:f.projection,reviewOnly:true,publicationApproved:false,humanReview:false}),{flag:'wx'});
 console.log(JSON.stringify({target:490,topics:64,files:f.writes.size,suites:extraSuites.length,publicationApproved:false}));
}
