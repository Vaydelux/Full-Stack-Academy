/** Overlay only verified learner assets and actual reading UI on the exact 490-lesson detached baseline. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,existsSync,lstatSync,realpathSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {assertP1Checkout} from './p1-publication-review.mjs';
const [root,input,...extra]=process.argv.slice(2);assert.ok(root&&input&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');
const source=realpathSync(process.cwd()),hash=b=>createHash('sha256').update(b).digest('hex'),m=JSON.parse(readFileSync(input,'utf8'));assert.equal(m.sourceCommit,process.env.GITHUB_SHA);assert.equal(m.baseline,'2685a332f1225752826e6a9e87242b3b8734d808');assert.equal(m.publicationApproved,false);assert.equal(m.creditEnabled,false);assert.equal(m.applicable,false);assert.equal(m.topics.length,151);
assertP1Checkout(root,{reviewOnly:true,expectedHead:m.baseline});
const cp=JSON.parse(readFileSync(join(root,'docs/checkpoint.json'),'utf8'));assert.equal(cp.snapshot.publishedLessons,490);assert.equal(cp.snapshot.labFixtures,489);
const changes=new Set(),allowed=/^(?:examples\/(?:p5-learner-wave32|p5-learner-wave33|p5-distributed-runtime\/learner-wave34|p6-learner-wave35)\/|scripts\/(?:learner-reading-wave35\.(?:mjs|d\.mts)|reading-practice\.(?:mjs|d\.mts)|run-p5-distributed-learner-local\.sh)$|src\/components\/course\/(?:OpenResponsePractice|ReadingPracticePanel|ReadingEditionArticle)\.tsx$|src\/app\/learn\/\[lessonId\]\/page\.tsx$)/;
for(const t of m.topics)assert.equal(hash(readFileSync(join(root,t.source))),t.manuscriptSha256,'Baseline manuscript drift '+t.id);
for(const a of m.assets){const from=join(source,a.path),to=join(root,a.path),bytes=readFileSync(from);assert.equal(hash(bytes),a.sha256);if(existsSync(to)&&hash(readFileSync(to))===a.sha256)continue;assert.match(a.path,allowed,'Unexpected changed baseline dependency '+a.path);assert.ok(!existsSync(to)||lstatSync(to).isFile());mkdirSync(dirname(to),{recursive:true});writeFileSync(to,bytes);changes.add(a.path);}
assertP1Checkout(root,{reviewOnly:true,expectedHead:m.baseline,allowedChanges:changes});
for(const p of ['docs/checkpoint.json','src/content/lesson-registry.tsx','src/lib/academy/published.ts','package.json'])assert.ok(!changes.has(p));
console.log(JSON.stringify({baseline:m.baseline,topics:m.topics.length,changedFiles:changes.size,integratedLessons:490,publicationApproved:false,creditEnabled:false}));
