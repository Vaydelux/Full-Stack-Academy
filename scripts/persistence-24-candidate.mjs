/** Three-module, detached-only candidate. Never emits a publishable patch. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync,mkdirSync,realpathSync,readdirSync} from 'node:fs';
import {join,dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {buildPersistencePlan} from './persistence-release-plan.mjs';
import {projectPersistenceReview} from './persistence-review-projection.mjs';
import {projectionFingerprint,verifyProjectionOnDisk} from './forms-query-projection-integrity.mjs';
import {assertP1Checkout,markP1ReviewFixture} from './p1-publication-review.mjs';
export const modules=Object.freeze(['12.04','12.05','13.02']);
export const ids=Object.freeze(modules.flatMap(m=>Array.from({length:8},(_,i)=>m+'.0'+(i+1))));
const route='src/app/learn/[lessonId]/page.tsx',sitemap='src/app/sitemap.ts',blocks='src/components/course/LessonBlocks.tsx';
const hash=b=>createHash('sha256').update(b).digest('hex'),enc=x=>JSON.stringify(x,null,2)+'\n';
const once=(source,old,next)=>{assert.equal(source.split(old).length,2,'Missing or ambiguous projection marker: '+old);return source.replace(old,()=>next);};
export function project24(read,exists){
 const cp=JSON.parse(read('docs/checkpoint.json'));assert.equal(cp.snapshot.publishedLessons,410);
 const catalog=JSON.parse(read('data/curriculum.json')),plan=buildPersistencePlan(catalog,read);
 const writes=new Map(),records=[],shared=new Set(['package.json','src/content/lesson-registry.tsx','src/lib/academy/published.ts']);
 for(const id of modules){
  const courseModule=plan.modules.find(m=>m.id===id);assert.ok(courseModule);
  const p=projectPersistenceReview(courseModule,catalog,p=>writes.get(p)??read(p),p=>writes.has(p)||exists(p));
  for(const [path,body] of p.writes){assert.ok(!writes.has(path)||shared.has(path));writes.set(path,body);}
  for(const t of courseModule.topics){
   const slug='persistence-'+t.id.replaceAll('.','-'),dir='labs/'+slug+'/',metaPath='src/content/lessons/'+t.id+'.meta.json',articlePath='src/content/lessons/'+t.id+'.mdx',command='npm run lab:'+slug;
   const meta=JSON.parse(writes.get(metaPath));assert.equal(meta.reviewedAt,'2000-01-01');meta.reviewedAt=null;writes.set(metaPath,enc(meta));
   const sql=t.kind==='sql-contract',prisma=id==='13.02',hosted=id==='12.05'||prisma;
   const note=hosted?'Instructor comparison requires the isolated Linux hosted qualification runner.':'Instructor comparison uses a fresh disposable PostgreSQL 17 database on the isolated runner.';
   const learner=sql?'For edited SQL, copy the starter outside the checkout and use the trusted local learner command from the reading edition.':prisma?'For edited TypeScript, use the trusted local Prisma learner command from the reading edition.':'Record your own measured or operational evidence; the instructor comparison is not automatic grading.';
   let body=once(writes.get(articlePath),"import { LearningGoals, LessonStep, Misconception }","import { LearningGoals, LessonStep, Misconception, LabGate }");
   assert.match(body,/## Review-only local lab\n[\s\S]*?## Official references/);
   body=body.replace(/## Review-only local lab\n[\s\S]*?## Official references/,()=> '## Candidate instructor acceptance\n\n**NOT PUBLISHED — detached candidate only.** '+note+' '+learner+' Never use live infrastructure.\n\n<LabGate lessonId="'+t.id+'" labId="lab.node.'+slug+'" commands={'+JSON.stringify([command])+'} interactive={false} candidate={true} />\n\n## Official references');
   writes.set(articlePath,body);
   const lab=JSON.parse(writes.get(dir+'lab.json'));lab.runtime='persistence-24-detached-ci';lab.expected='Run the exact instructor acceptance on a fresh disposable runtime; learner evidence remains independent.';writes.set(dir+'lab.json',enc(lab));
   writes.set(dir+'solution.test.mjs',"import test from 'node:test';\nimport {runCandidateTopic} from '../../scripts/persistence-24-runtime.mjs';\ntest('"+t.id+" detached instructor acceptance',{timeout:900000},()=>runCandidateTopic('"+t.id+"'));\n");
   records.push({id:t.id,kind:t.kind,sourceBindings:t.bindings,sourceFingerprint:courseModule.fingerprint,command,editable:sql||prisma,publicationApproved:false});
  }
 }
 assert.deepEqual(records.map(r=>r.id),ids);assert.equal(writes.size,171);
 let body=read(route);
 body=once(body,"import { LessonArticle } from '@/content/lesson-registry';","import { LessonArticle } from '@/content/lesson-registry';\nimport { DraftLessonScope } from '@/components/course/DraftLessonScope';\nconst candidate24Ids = new Set("+JSON.stringify(ids)+");");
 body=once(body,'robots: { index: Boolean(authored || mdxMeta), follow: true },','robots: { index: !candidate24Ids.has(lessonId) && Boolean(authored || mdxMeta), follow: true },');
 body=once(body,'alternates: (authored || mdxMeta) && getPublicOrigin()','alternates: !candidate24Ids.has(lessonId) && (authored || mdxMeta) && getPublicOrigin()');
 body=once(body,'const localRubric = mdxMeta ? lessonRubric(lessonId) : undefined;','const localRubric = mdxMeta && !candidate24Ids.has(lessonId) ? lessonRubric(lessonId) : undefined;');
 body=once(body,"mdxMeta.reviewedAt === null ? 'Automated-qualified · Human review pending'","candidate24Ids.has(lessonId) ? 'Detached candidate · Not published' : mdxMeta.reviewedAt === null ? 'Automated-qualified · Human review pending'");
 body=once(body,'{mdxMeta.reviewedAt === null &&','{!candidate24Ids.has(lessonId) && mdxMeta.reviewedAt === null &&');
 body=once(body,'<LessonArticle lessonId={lessonId} />','{candidate24Ids.has(lessonId) ? <DraftLessonScope><LessonArticle lessonId={lessonId} /></DraftLessonScope> : <LessonArticle lessonId={lessonId} />}');
 writes.set(route,body);
 writes.set(sitemap,once(read(sitemap),'...PUBLISHED_LESSON_IDS.map((id)','...PUBLISHED_LESSON_IDS.filter(id => !'+JSON.stringify(ids)+'.includes(id)).map((id)'));
 // Isolate the exact eight Prisma teaching excerpts from application compilation.
 const ts=JSON.parse(read('tsconfig.json'));for(const id of ids.filter(x=>x.startsWith('13.02'))){const pattern='labs/persistence-'+id.replaceAll('.','-')+'/**/*';assert.ok(!ts.exclude.includes(pattern));ts.exclude.push(pattern);}writes.set('tsconfig.json',enc(ts));
 let gate=read(blocks);
 gate=once(gate,'interactive = true }: { lessonId: string; labId: string; commands: string[]; interactive?: boolean }','interactive = true, candidate = false }: { lessonId: string; labId: string; commands: string[]; interactive?: boolean; candidate?: boolean }');
 gate=once(gate,'Try it yourself — verified lab path</h2>',"{candidate ? 'Candidate lab — instructor acceptance' : 'Try it yourself — verified lab path'}</h2>");
 gate=once(gate,'Run this lab locally in Node.js. No browser simulation or server-side execution.',"{candidate ? 'Detached instructor comparison on disposable infrastructure; not automatic learner grading.' : 'Run this lab locally in Node.js. No browser simulation or server-side execution.'}");
 gate=once(gate,'Lab results are verified locally by the developer. Course progress currently remains self-assessed in this browser.',"{candidate ? 'Candidate only: no course credit or publication approval.' : 'Lab results are verified locally by the developer. Course progress currently remains self-assessed in this browser.'}");
 writes.set(blocks,gate);
 const checkpoint=markP1ReviewFixture(cp,'24 persistence topics');checkpoint.snapshot={...cp.snapshot,publishedLessons:434,authoredMdxLessons:433,labFixtures:433,completeModules:[...cp.snapshot.completeModules,...modules].sort()};writes.set('docs/checkpoint.json',enc(checkpoint));
 assert.equal(writes.size,176);
 const regular=new Map([...writes].filter(([p])=>p!==route));
 const projection={...projectionFingerprint(regular),reviewRouteSha256:hash(writes.get(route)),totalFiles:writes.size};
 return {writes,regular,records,projection,publicationApproved:false};
}
export function candidateContext(root,env=process.env){
 assert.equal(env.GITHUB_ACTIONS,'true');assert.equal(env.RUNNER_OS,'Linux');assert.equal(env.ACADEMY_PERSISTENCE_24,'YES');assert.equal(process.version,'v24.11.1');
 const source=realpathSync(env.ACADEMY_PERSISTENCE_24_SOURCE);assert.notEqual(source,realpathSync(root));
 const head=assertP1Checkout(source,{expectedHead:env.GITHUB_SHA});
 const read=p=>readFileSync(join(source,p),'utf8'),exists=p=>existsSync(join(source,p));
 return {source,head,...project24(read,exists)};
}
export function verify24(root,env=process.env){
 const f=candidateContext(root,env),read=p=>readFileSync(join(root,p),'utf8');
 assertP1Checkout(root,{reviewOnly:true,expectedHead:f.head,allowedChanges:new Set(f.writes.keys())});
 verifyProjectionOnDisk(f.regular,read);assert.equal(read(route),f.writes.get(route));
 const mdx=readdirSync(join(root,'src/content/lessons')).filter(n=>n.endsWith('.meta.json'));assert.equal(mdx.length,433);
 const labs=readdirSync(join(root,'labs')).filter(n=>existsSync(join(root,'labs',n,'lab.json')));assert.equal(labs.length,433);
 return f;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=realpathSync(fileURLToPath(new URL('../',import.meta.url)));assert.equal(process.argv.length,2);
 const f=candidateContext(root);assertP1Checkout(root,{reviewOnly:true,expectedHead:f.head});
 for(const [path,body] of f.writes){const file=join(root,path);mkdirSync(dirname(file),{recursive:true});writeFileSync(file,body);}
 verify24(root);
 writeFileSync(join(process.env.RUNNER_TEMP,'candidate24.json'),enc({commit:f.head,baseline:410,target:434,modules,topics:ids,projection:f.projection,records:f.records,reviewOnly:true,publicationApproved:false,humanReview:false}),{flag:'wx'});
 console.log(JSON.stringify({target:434,topics:24,files:176,editable:14,publicationApproved:false}));
}
