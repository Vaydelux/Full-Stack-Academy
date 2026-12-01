/** Explicit detached CI rehearsal guard. Never recognizes a release as qualified. */
import assert from 'node:assert/strict';
import {readFileSync,lstatSync,realpathSync} from 'node:fs';
import {join,relative,sep} from 'node:path';
import {createHash} from 'node:crypto';
import {assertP1Checkout} from './p1-publication-review.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
export const performanceIds=Object.freeze(Array.from({length:8},(_,i)=>'12.04.0'+(i+1)));
export function verifyPerformanceReview(root,env=process.env){
 assert.equal(env.GITHUB_ACTIONS,'true');assert.equal(env.ACADEMY_PERFORMANCE_REVIEW,'YES');assert.equal(env.ACADEMY_PERFORMANCE_OFFLINE,'YES');
 const base=realpathSync(env.RUNNER_TEMP),path=join(base,'performance-offline-fixture.json');
 assert.ok(lstatSync(path).isFile()&&!lstatSync(path).isSymbolicLink());
 const rel=relative(realpathSync(root),base);assert.ok(rel==='..'||rel.startsWith('..'+sep),'Runner output must be external');
 const fixture=JSON.parse(readFileSync(path,'utf8'));
 assert.equal(fixture.commit,env.GITHUB_SHA);assert.deepEqual(fixture.topics,performanceIds);assert.equal(fixture.reviewOnly,true);assert.equal(fixture.publicationApproved,false);
 assert.equal(fixture.files.length,62);const paths=new Set(fixture.files.map(f=>f.path));assert.equal(paths.size,62);
 assert.ok(paths.has('src/app/learn/[lessonId]/page.tsx')&&paths.has('src/app/sitemap.ts')&&paths.has('docs/checkpoint.json'));
 const allowed=new Set(['src/app/learn/[lessonId]/page.tsx','src/app/sitemap.ts','docs/checkpoint.json','package.json','src/content/lesson-registry.tsx','src/lib/academy/published.ts']);
 for(const id of performanceIds){
  const dir='labs/persistence-'+id.replaceAll('.','-')+'/';
  for(const p of ['src/content/lessons/'+id+'.mdx','src/content/lessons/'+id+'.meta.json',...['starter.sql','solution.sql','lab.json','solution.test.mjs',([2,3,4,6].includes(Number(id.at(-1)))?'acceptance.sql':'acceptance.md')].map(p=>dir+p)])allowed.add(p);
 }
 assert.deepEqual([...paths].sort(),[...allowed].sort());
 assertP1Checkout(root,{reviewOnly:true,expectedHead:env.GITHUB_SHA,allowedChanges:paths});
 for(const f of fixture.files){const file=join(root,f.path);assert.ok(lstatSync(file).isFile()&&!lstatSync(file).isSymbolicLink());assert.equal(hash(readFileSync(file)),f.sha256,'Detached review source drift '+f.path);}
 const cp=JSON.parse(readFileSync(join(root,'docs/checkpoint.json'),'utf8'));assert.equal(cp.status,'LOCAL-REVIEW-FIXTURE-DO-NOT-COMMIT');assert.equal(cp.snapshot.publishedLessons,418);
 return fixture;
}
export function reviewMetaAllowed(meta,fixture){return fixture?.reviewOnly===true&&fixture.publicationApproved===false&&performanceIds.includes(meta.id)&&meta.reviewedAt===null&&meta.automatedQualifiedAt===undefined;}
