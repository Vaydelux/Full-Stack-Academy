/** Detached local candidate only. No production publication or completion credit. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,existsSync,realpathSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {composeBatch} from './compose-persistence-batch.mjs';
import {buildPersistencePlan} from './persistence-release-plan.mjs';
import {assertP1Checkout,markP1ReviewFixture} from './p1-publication-review.mjs';
import {verifyProjectionOnDisk} from './forms-query-projection-integrity.mjs';
const root=realpathSync(fileURLToPath(new URL('../',import.meta.url)));
assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.ACADEMY_PERSISTENCE_REVIEW,'YES');assert.equal(process.version,'v24.11.1');
const head=assertP1Checkout(root,{reviewOnly:true});
const read=p=>readFileSync(join(root,p),'utf8'),exists=p=>existsSync(join(root,p));
const cp=JSON.parse(read('docs/checkpoint.json')),catalog=JSON.parse(read('data/curriculum.json'));
const projection=composeBatch({catalog,modules:buildPersistencePlan(catalog,read).modules,read,exists,publishedLessons:cp.snapshot.publishedLessons});
const ids=projection.records.map(r=>r.id);assert.equal(ids.length,80);
const route='src/app/learn/[lessonId]/page.tsx';
let body=read(route);
function once(old,next){assert.equal(body.split(old).length,2,'Unexpected lesson route source drift');body=body.replace(old,()=>next);}
once("import { LessonArticle } from '@/content/lesson-registry';","import { LessonArticle } from '@/content/lesson-registry';\nimport { DraftLessonScope } from '@/components/course/DraftLessonScope';\nconst persistenceReviewIds = new Set("+JSON.stringify(ids)+");");
once('robots: { index: Boolean(authored || mdxMeta), follow: true },','robots: { index: !persistenceReviewIds.has(lessonId) && Boolean(authored || mdxMeta), follow: true },');
once('alternates: (authored || mdxMeta) && getPublicOrigin()','alternates: !persistenceReviewIds.has(lessonId) && (authored || mdxMeta) && getPublicOrigin()');
once("const localRubric = mdxMeta ? lessonRubric(lessonId) : undefined;","const localRubric = mdxMeta && !persistenceReviewIds.has(lessonId) ? lessonRubric(lessonId) : undefined;");
once("mdxMeta.reviewedAt === null ? 'Automated-qualified · Human review pending'","persistenceReviewIds.has(lessonId) ? 'Detached review only · Not published' : mdxMeta.reviewedAt === null ? 'Automated-qualified · Human review pending'");
once('<LessonArticle lessonId={lessonId} />','{persistenceReviewIds.has(lessonId) ? <DraftLessonScope><LessonArticle lessonId={lessonId} /></DraftLessonScope> : <LessonArticle lessonId={lessonId} />}');
const writes=new Map(projection.writes);writes.set(route,body);
// The retained learner snippets are intentionally incomplete red/green excerpts,
// not application modules. The original draft files already have separate compiler
// boundaries. Mirror that boundary only in this detached review fixture.
const config=JSON.parse(read('tsconfig.json'));
assert.ok(Array.isArray(config.exclude)&&!config.exclude.includes('labs/persistence-*/**/*'));
config.exclude.push('labs/persistence-*/**/*');
writes.set('tsconfig.json',JSON.stringify(config,null,2)+'\n');
writes.set('docs/checkpoint.json',JSON.stringify(markP1ReviewFixture(cp,'80 persistence topics'),null,2)+'\n');
for(const [path,source] of writes){const target=join(root,path);mkdirSync(dirname(target),{recursive:true});writeFileSync(target,source);}
function verify(){assertP1Checkout(root,{reviewOnly:true,expectedHead:head,allowedChanges:new Set(writes.keys())});verifyProjectionOnDisk(projection.writes,read);assert.equal(read(route),writes.get(route));assert.equal(read('docs/checkpoint.json'),writes.get('docs/checkpoint.json'));assert.equal(read('tsconfig.json'),writes.get('tsconfig.json'));}
verify();
const out=join(realpathSync(process.env.RUNNER_TEMP),'persistence-fixture.json');
writeFileSync(out,JSON.stringify({commit:head,topics:ids,sourceProjection:projection.projection,files:projection.writes.size,reviewOnly:true,publicationApproved:false},null,2)+'\n',{flag:'wx'});
// Deliberately do not run the release-content validator: incomplete labs and
// draft copy are release blockers. Only build/typecheck the disposable fixture.
for(const command of ['build','typecheck']){execFileSync('npm',['run',command],{cwd:root,stdio:'inherit',timeout:1200000,env:{...process.env,NEXT_TELEMETRY_DISABLED:'1'}});verify();}
