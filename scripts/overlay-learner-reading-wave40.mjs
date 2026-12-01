import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,existsSync,lstatSync,realpathSync} from 'node:fs';
import {join,dirname,posix} from 'node:path';
import {createHash} from 'node:crypto';
import {assertP1Checkout} from './p1-publication-review.mjs';
const [root,input,...extra]=process.argv.slice(2);assert.ok(root&&input&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');const source=realpathSync(process.cwd()),m=JSON.parse(readFileSync(input,'utf8')),hash=b=>createHash('sha256').update(b).digest('hex');
assert.equal(m.sourceCommit,process.env.GITHUB_SHA);assert.equal(m.baseline,'3f91363609e37832d4dfe57c0c3e8528d97bc037');assert.equal(m.inventoryArtifactId,15436410934);assert.equal(m.topics.length,399);assert.equal(m.publicationApproved,false);assert.equal(m.creditEnabled,false);assert.equal(m.applicable,false);
assertP1Checkout(root,{reviewOnly:true,expectedHead:m.baseline});
const cp=JSON.parse(readFileSync(join(root,'docs/checkpoint.json')));assert.equal(cp.snapshot.publishedLessons,490);assert.equal(cp.snapshot.labFixtures,489);
const allowed=/^(?:examples\/(?:p5-learner-wave32|p5-learner-wave33|p5-distributed-runtime\/learner-wave34|p6-learner-wave35|p6-learner-wave36|p6-learner-wave37|p6-learner-infra-wave38|p7-learner-wave39|p7-platform-learner-wave39|p7-capstone-learner-wave40)\/|scripts\/(?:learner-reading-wave40\.(?:mjs|d\.mts)|reading-practice\.mjs)$|src\/components\/course\/(?:ReadingPracticePanel|OpenResponsePractice)\.tsx$)/;
const changes=new Set();for(const t of m.topics)assert.equal(hash(readFileSync(join(root,t.source))),t.manuscriptSha256,'Baseline manuscript drift '+t.id);
for(const a of m.assets){assert.equal(posix.normalize(a.path),a.path);assert.ok(!a.path.startsWith('/')&&!a.path.startsWith('../'));const from=join(source,a.path),to=join(root,a.path),bytes=readFileSync(from);assert.equal(hash(bytes),a.sha256);if(existsSync(to)&&hash(readFileSync(to))===a.sha256)continue;assert.match(a.path,allowed,'Unexpected changed dependency '+a.path);assert.ok(!existsSync(to)||lstatSync(to).isFile());mkdirSync(dirname(to),{recursive:true});writeFileSync(to,bytes);changes.add(a.path);}
assertP1Checkout(root,{reviewOnly:true,expectedHead:m.baseline,allowedChanges:changes});for(const p of ['docs/checkpoint.json','src/content/lesson-registry.tsx','src/lib/academy/published.ts','package.json'])assert.ok(!changes.has(p));
console.log(JSON.stringify({baseline:m.baseline,topics:399,changedFiles:changes.size,integratedLessons:490,publicationApproved:false}));
