/** Compose the entire 80-topic NON-APPLICABLE review overlay in memory.
 * Never write into the source tree or authorize publication. */
import assert from 'node:assert/strict';
import {readFileSync,existsSync,mkdirSync,writeFileSync,realpathSync,lstatSync} from 'node:fs';
import {join,relative,isAbsolute,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {buildPersistencePlan} from './persistence-release-plan.mjs';
import {projectPersistenceReview} from './persistence-review-projection.mjs';
import {projectionFingerprint} from './forms-query-projection-integrity.mjs';
import {suiteFor,sourceBinding} from './persistence-review-exercise.mjs';
export const batchIds=['12.04','12.05','13.01','13.02','13.03','13.04','14.01','14.02','14.03','14.04'];
const shared=new Set(['src/content/lesson-registry.tsx','src/lib/academy/published.ts','package.json']);
const hash=s=>createHash('sha256').update(s).digest('hex');
export function composeBatch({catalog,modules,read,exists,publishedLessons}){
 assert.equal(publishedLessons,410,'Expected integrated baseline');
 const writes=new Map(),records=[],seen=new Set(),manifest=[];
 const overlayRead=p=>writes.has(p)?writes.get(p):read(p),overlayExists=p=>writes.has(p)||exists(p);
 for(const id of batchIds){
  const courseModule=modules.find(m=>m.id===id);assert.ok(courseModule);
  const p=projectPersistenceReview(courseModule,catalog,overlayRead,overlayExists);
  assert.equal(p.applicable,false);assert.equal(p.publicationApproved,false);
  for(const [path,body] of p.writes){
   assert.ok(!writes.has(path)||shared.has(path),'Duplicate nonregistry target '+path);
   writes.set(path,body);
  }
  for(const row of p.records){assert.ok(!seen.has(row.id));seen.add(row.id);records.push(row);}
  manifest.push({id,sourceFingerprint:courseModule.fingerprint,projectionFingerprint:p.fingerprint});
 }
 assert.equal(writes.size,563);assert.equal(records.length,80);
 // Keep all publication blockers; add separately executable review commands.
 const reviewExercises=records.filter(r=>suiteFor(r.id)).map(r=>({id:r.id,suite:suiteFor(r.id),command:'node scripts/persistence-review-exercise.mjs --run '+r.id,sourceDigest:sourceBinding(r.id).sourceDigest,scope:'partial-disposable-exercise',publicationApproved:false}));
 assert.equal(reviewExercises.length,43);
 for(const r of records){
  assert.equal(r.publicationApproved,false);assert.equal(r.runtimeExecuted,false);
  assert.ok(writes.get('src/content/lessons/'+r.id+'.mdx').includes('NOT PUBLISHED'));
  assert.ok(!writes.get('src/content/lessons/'+r.id+'.mdx').includes('<LabGate'));
  assert.ok(writes.get('src/content/lesson-registry.tsx').includes('./lessons/'+r.id+'.mdx'));
 }
 return {writes,records,reviewExercises,modules:manifest,projection:projectionFingerprint(writes),applicable:false,publicationApproved:false};
}
if(process.argv[1]&&realpathSync(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=fileURLToPath(new URL('../',import.meta.url)),read=p=>readFileSync(join(root,p),'utf8'),exists=p=>existsSync(join(root,p)),git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',timeout:30000,maxBuffer:32*1024*1024});
 const clean=()=>{assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');assert.ok(git('ls-files','-v','-z').split('\0').filter(Boolean).every(x=>x.startsWith('H ')));return git('rev-parse','HEAD').trim();};
 const head=clean(),[output,...extra]=process.argv.slice(2);assert.ok(output&&!extra.length);
 const out=realpathSync(output),rel=relative(realpathSync(root),out);assert.ok(isAbsolute(rel)||rel==='..'||rel.startsWith('..'+sep));assert.ok(lstatSync(output).isDirectory());
 const catalog=JSON.parse(read('data/curriculum.json')),modules=buildPersistencePlan(catalog,read).modules,cp=JSON.parse(read('docs/checkpoint.json'));
 const result=composeBatch({catalog,modules,read,exists,publishedLessons:cp.snapshot.publishedLessons});
 const manifest={schemaVersion:1,commit:head,baseline:410,target:490,modules:result.modules,projection:result.projection,files:[...result.writes].map(([path,body])=>({path,sha256:hash(body),preimageSha256:exists(path)?hash(read(path)):null})),obligations:result.records,reviewExercises:result.reviewExercises,applicable:false,publicationApproved:false};
 const overlay=join(out,'NON-APPLICABLE-overlay');mkdirSync(overlay);
 for(const [path,body] of result.writes){const target=join(overlay,path);mkdirSync(join(target,'..'),{recursive:true});writeFileSync(target,body,{flag:'wx'});}
 assert.deepEqual(projectionFingerprint(new Map([...result.writes.keys()].map(path=>[path,readFileSync(join(overlay,path),'utf8')]))),result.projection);
 writeFileSync(join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
 assert.equal(clean(),head);
 console.log(JSON.stringify({commit:head,topics:80,files:563,projection:result.projection,reviewExercises:result.reviewExercises.length,blockedWrappers:result.records.filter(r=>!r.executableTopicWrapper).length,applicable:false,publicationApproved:false}));
}
