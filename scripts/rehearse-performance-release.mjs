/** 418-lesson release-shape rehearsal only; never exports an applicable patch. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync,mkdirSync,readdirSync,realpathSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {buildPersistencePlan} from './persistence-release-plan.mjs';
import {projectPersistenceReview} from './persistence-review-projection.mjs';
import {assertP1Checkout,markP1ReviewFixture} from './p1-publication-review.mjs';
import {projectionFingerprint,verifyProjectionOnDisk} from './forms-query-projection-integrity.mjs';
import {loadContract,validateObservation} from './persistence-exact-runtime.mjs';
const root=realpathSync(fileURLToPath(new URL('../',import.meta.url))),read=p=>readFileSync(join(root,p),'utf8'),exists=p=>existsSync(join(root,p)),hash=b=>createHash('sha256').update(b).digest('hex');
assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.ACADEMY_PERFORMANCE_REVIEW,'YES');
const head=assertP1Checkout(root,{reviewOnly:true}),historical='0f39149ca1fa5064f635b1f7b2ef797a95a4c54f';
assert.equal(head,process.env.GITHUB_SHA);
const evidence=process.argv[2],offline=process.argv[3]==='--offline',projectOnly=process.argv[3]==='--project-only';assert.ok(evidence&&(process.argv.length===3||(offline||projectOnly)&&process.argv.length===4));if(projectOnly)assert.equal(process.env.ACADEMY_PERFORMANCE_ADOPTION,'YES');
if(offline)assert.equal(process.env.ACADEMY_PERFORMANCE_OFFLINE,'YES');
const ids=Array.from({length:8},(_,i)=>'12.04.0'+(i+1));
const git=(...args)=>execFileSync('git',args,{cwd:root,maxBuffer:32*1024*1024});
const receipts=ids.map(id=>{
 const bytes=readFileSync(join(evidence,id,'receipt.json')),r=JSON.parse(bytes);
 assert.equal(r.commit,historical);assert.equal(r.id,id);assert.equal(r.publicationApproved,false);assert.equal(r.humanReview,false);
 validateObservation(id,r.result);
 for(const b of r.bindings)assert.equal(hash(git('show',historical+':'+b.path)),b.sha256,'Historical evidence drift '+b.path);
 const current=loadContract(id);assert.deepEqual(r.bindings.slice(0,5),current.bindings);
 return {id,receiptSha256:hash(bytes),runtimeCommit:historical};
});
const cp=JSON.parse(read('docs/checkpoint.json')),catalog=JSON.parse(read('data/curriculum.json'));assert.equal(cp.snapshot.publishedLessons,410);
const courseModule=buildPersistencePlan(catalog,read).modules.find(m=>m.id==='12.04'),project=projectPersistenceReview(courseModule,catalog,read,exists),writes=new Map(project.writes);
const enc=x=>JSON.stringify(x,null,2)+'\n';
for(const id of ids){
 const slug='persistence-'+id.replaceAll('.','-'),dir='labs/'+slug+'/',labId='lab.node.'+slug,command='npm run lab:'+slug,metaPath='src/content/lessons/'+id+'.meta.json',articlePath='src/content/lessons/'+id+'.mdx';
 const meta=JSON.parse(writes.get(metaPath));assert.equal(meta.reviewedAt,'2000-01-01');meta.reviewedAt=null;writes.set(metaPath,enc(meta));
 let body=writes.get(articlePath).replace("import { LearningGoals, LessonStep, Misconception }","import { LearningGoals, LessonStep, Misconception, LabGate }");
 body=body.replace('**It is a draft manuscript, not published course content.**','**Detached release rehearsal only. No publication or course credit is granted.**');
 assert.match(body,/## Review-only local lab\n[\s\S]*?## Official references/);
 body=body.replace(/## Review-only local lab\n[\s\S]*?## Official references/,()=> '## Guided local lab\n\n**NOT PUBLISHED — detached release-shape rehearsal.** On Linux with Docker and PostgreSQL 17 client tools, set ACADEMY_EXACT_LOCAL=YES before running the instructor comparison in a fresh disposable database. The npm command runs the original starter and solution. For semantic SQL topics, copy the starter to a file outside the clean checkout and use the learner checker described below. Collect your own measurements separately. Never use live infrastructure.\n\n<LabGate lessonId="'+id+'" labId="'+labId+'" commands={'+JSON.stringify([command])+'} interactive={false} />\n\n## Official references');
 if([2,3,4,6].includes(Number(id.at(-1))))body=body.replace('## Official references','To test your edited SQL against the named semantic contract, run `ACADEMY_EXACT_LOCAL=YES bash scripts/qualify-persistence-exact.sh '+id+' --learner /absolute/path/to/your.sql` on Linux. Use only your own SQL in the disposable container. This is local feedback, not certified grading.\n\n## Official references');
 assert.ok(body.includes('<LabGate')&&body.includes('NOT PUBLISHED'));
 writes.set(articlePath,body);
 const lab=JSON.parse(writes.get(dir+'lab.json'));lab.runtime='postgresql-17-disposable-docker';lab.expected='Execute the source-bound instructor and starter comparison on a new disposable PostgreSQL 17 database; review observations independently.';writes.set(dir+'lab.json',enc(lab));
 writes.set(dir+'solution.test.mjs',"import test from 'node:test';\nimport {runPerformanceLab} from '../../scripts/performance-lab-runner.mjs';\ntest('"+id+" disposable instructor acceptance',{timeout:180000},()=>runPerformanceLab('"+id+"'));\n");
}
const route='src/app/learn/[lessonId]/page.tsx';let body=read(route);
function once(old,next){assert.equal(body.split(old).length,2);body=body.replace(old,()=>next);}
once("import { LessonArticle } from '@/content/lesson-registry';","import { LessonArticle } from '@/content/lesson-registry';\nimport { DraftLessonScope } from '@/components/course/DraftLessonScope';\nconst performanceReviewIds = new Set("+JSON.stringify(ids)+");");
once('robots: { index: Boolean(authored || mdxMeta), follow: true },','robots: { index: !performanceReviewIds.has(lessonId) && Boolean(authored || mdxMeta), follow: true },');
once('alternates: (authored || mdxMeta) && getPublicOrigin()','alternates: !performanceReviewIds.has(lessonId) && (authored || mdxMeta) && getPublicOrigin()');
once('const localRubric = mdxMeta ? lessonRubric(lessonId) : undefined;','const localRubric = mdxMeta && !performanceReviewIds.has(lessonId) ? lessonRubric(lessonId) : undefined;');
once("mdxMeta.reviewedAt === null ? 'Automated-qualified · Human review pending'","performanceReviewIds.has(lessonId) ? 'Detached release rehearsal · Not published' : mdxMeta.reviewedAt === null ? 'Automated-qualified · Human review pending'");
once('{mdxMeta.reviewedAt === null &&','{!performanceReviewIds.has(lessonId) && mdxMeta.reviewedAt === null &&');
once('<LessonArticle lessonId={lessonId} />','{performanceReviewIds.has(lessonId) ? <DraftLessonScope><LessonArticle lessonId={lessonId} /></DraftLessonScope> : <LessonArticle lessonId={lessonId} />}');
writes.set(route,body);
const sitemap='src/app/sitemap.ts';writes.set(sitemap,read(sitemap).replace('...PUBLISHED_LESSON_IDS.map((id)','...PUBLISHED_LESSON_IDS.filter(id => !'+JSON.stringify(ids)+'.includes(id)).map((id)'));
const checkpoint=markP1ReviewFixture(cp,'12.04 performance release rehearsal');
checkpoint.snapshot={...cp.snapshot,publishedLessons:418,authoredMdxLessons:417,labFixtures:417,completeModules:[...cp.snapshot.completeModules,'12.04'].sort()};
writes.set('docs/checkpoint.json',enc(checkpoint));
assert.equal(writes.size,62);
for(const [path,value] of writes){const file=join(root,path);mkdirSync(dirname(file),{recursive:true});writeFileSync(file,value);}
// Keep the production projection path policy strict. This exact dynamic route
// is the only bracketed path in the detached fixture; bind its bytes separately.
const fingerprintWrites=new Map([...writes].filter(([path])=>path!==route));
assert.equal(fingerprintWrites.size,writes.size-1);
const verify=()=>{assertP1Checkout(root,{reviewOnly:true,expectedHead:head,allowedChanges:new Set(writes.keys())});verifyProjectionOnDisk(fingerprintWrites,read);assert.equal(read(route),writes.get(route),'Review route drift');};
verify();
const mdx=readdirSync(join(root,'src/content/lessons')).filter(n=>n.endsWith('.meta.json')).map(n=>JSON.parse(read('src/content/lessons/'+n)).id);
const authored=read('src/lib/academy/authored-content.ts').match(/export const AUTHORED_LESSON_IDS\s*=\s*\[([^\]]+)\]/);assert.ok(authored);
assert.equal(mdx.length,417);assert.equal(new Set([...mdx,...[...authored[1].matchAll(/'([^']+)'/g)].map(m=>m[1])]).size,418);
if(projectOnly){
 writeFileSync(join(process.env.RUNNER_TEMP,'performance-prepared-projection.json'),enc({commit:head,topics:ids,receipts,projection:{...projectionFingerprint(fingerprintWrites),reviewRouteSha256:hash(writes.get(route)),totalFiles:writes.size},reviewOnly:true,publicationApproved:false,fullOfflineGatePassed:false}),{flag:'wx'});
 process.exit(0);
}
if(offline){
 writeFileSync(join(process.env.RUNNER_TEMP,'performance-offline-fixture.json'),enc({commit:head,topics:ids,files:[...writes].map(([path,value])=>({path,sha256:hash(value)})),reviewOnly:true,publicationApproved:false}),{flag:'wx'});
 for(const script of ['verify:content','checkpoint:check','verify:offline']){execFileSync('npm',['run',script],{cwd:root,stdio:'inherit',timeout:3600000});verify();}
}else for(const script of ['build','typecheck']){execFileSync('npm',['run',script],{cwd:root,stdio:'inherit',timeout:1200000});verify();}
writeFileSync(join(process.env.RUNNER_TEMP,'performance-release-rehearsal.json'),enc({commit:head,baseline:410,target:418,topics:ids,receipts,projection:{...projectionFingerprint(fingerprintWrites),reviewRouteSha256:hash(writes.get(route)),totalFiles:writes.size},reviewOnly:true,publicationApproved:false,fullOfflineGatePassed:offline,humanReview:false}),{flag:'wx'});
