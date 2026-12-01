/** Wave 23 source-bound evidence. Verify successful individual jobs without waiting for unrelated suites. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,lstatSync,realpathSync} from 'node:fs';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {suites,suiteFor,sourceBinding} from './persistence-review-exercise.mjs';
import {assembleSuite} from './p4-wave14-receipts.mjs';
import {buildPersistencePlan} from './persistence-release-plan.mjs';
export const evidenceCommit='ca58b3ccd145f9290825fe4d1ca663e0db67aa90',evidenceRun=46478201710;
export const setupModes={schema:['13.01.01'],relations:['13.01.02'],'generation-config':['13.01.03','13.01.05'],seed:['13.01.07']};
export const modules=['13.01','13.02','13.03','13.04','14.01','14.02','14.03','14.04'];
export const idsFor=ms=>ms.flatMap(m=>Array.from({length:8},(_,i)=>m+'.0'+(i+1)));
const root=fileURLToPath(new URL('../',import.meta.url)),read=p=>readFileSync(join(root,p),'utf8'),hash=b=>createHash('sha256').update(b).digest('hex');
const api='repos/Vaydelux/Full-Stack-Academy/actions',gh=(p)=>execFileSync('gh',['api',p],{timeout:120000,maxBuffer:64*1024*1024}),git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024});
const json=p=>JSON.parse(gh(p)),rows=(log,prefix)=>log.split(/\r?\n/).map(l=>l.replace(/^# /,'')).filter(l=>l.startsWith(prefix+' ')).map(l=>JSON.parse(l.slice(prefix.length+1)));
export function artifactNames(ms){
 const ids=idsFor(ms),ss=[...new Set(ids.map(suiteFor))].sort(),a=ss.map(s=>({name:'candidate64-suite-'+s,job:'suite ('+s+')'}));
 if(ms.includes('13.01'))for(const mode of Object.keys(setupModes))a.push({name:'exact-setup-'+mode,job:'setup-project ('+mode+')'});
 if(ms.includes('13.02'))for(const id of idsFor(['13.02']))a.push({name:'exact-learner-'+id,job:'editable-learner ('+id+')'});
 return a;
}
export function validateSuite(suite,log,packet,plan){
 const e=assembleSuite(suite,log,plan);assert.equal(packet.commit,evidenceCommit);assert.equal(packet.suite,suite);assert.equal(packet.logSha256,e.logSha256);assert.deepEqual(packet.topics,e.topics);assert.equal(packet.runtimeQualified,false);assert.equal(packet.publicationApproved,false);return e.topics;
}
function safeRead(p){const s=lstatSync(p);assert.ok(s.isFile()&&!s.isSymbolicLink()&&s.size<=16*1024*1024);return readFileSync(p);}
export function collect(ms,dir){
 assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');
 assert.equal(git('rev-parse','HEAD').trim(),process.env.GITHUB_SHA);git('merge-base','--is-ancestor',evidenceCommit,process.env.GITHUB_SHA);
 // Do not reuse evidence if any original runtime, draft, lock or qualification code changed.
 for(const p of git('diff','--name-only',evidenceCommit,'HEAD').trim().split('\n').filter(Boolean))assert.ok(new Set(['scripts/apply-qualified-prisma-wave26.mjs','.github/workflows/apply-prisma-wave26.yml','scripts/prisma-advanced-wave26.sh','examples/p4-runtime/prisma/topic-data/advanced-project-wave26.mjs','.github/workflows/prisma-advanced-wave26.yml','scripts/late-reading-wave26.mjs','.github/workflows/late-reading-wave26.yml','docs/qualification-wave-26.md','examples/p4-foundations/scripts/verify-source.mjs','examples/p4-foundations/tests/source.test.mjs','.github/workflows/late-topic-exercises.yml','scripts/late-topic-consolidate-wave25.mjs','tests/late-topic-consolidate-wave25.test.mjs','.github/workflows/persistence-obligations-wave25.yml','scripts/persistence-obligations-wave25.mjs','docs/qualification-wave-25.md','tests/prisma-adoption-project-wave25.test.mjs']).has(p)||/^scripts\/(?:prisma-adoption-|prisma-transport-|persistence-wave24-|prepare-prisma-adoption)|^tests\/(?:prisma-adoption-|persistence-wave24-)|^docs\/qualification-wave-24\.md$|^\.github\/workflows\/(?:prisma-adoption|persistence-closure)-wave24\.yml$|^(scripts\/(?:automated-release-provenance\.mjs|run-local-labs\.mjs|qualify-p3-isolated\.sh)|eslint\.config\.mjs)$/.test(p),'Prior evidence dependency drift '+p);
 const selected=idsFor(ms),plan=buildPersistencePlan(JSON.parse(read('data/curriculum.json')),read),run=json(api+'/runs/'+evidenceRun);assert.equal(run.head_sha,evidenceCommit);
 const needed=artifactNames(ms);let jobs,artifacts;
 // Individual suites are independent: wait only for the selected jobs, with a bounded timeout.
 for(let n=0;n<60;n++){
  jobs=json(api+'/runs/'+evidenceRun+'/jobs?per_page=100').jobs;artifacts=json(api+'/runs/'+evidenceRun+'/artifacts?per_page=100').artifacts;
  const found=needed.map(a=>jobs.find(j=>j.name===a.job));for(const j of found)if(j?.status==='completed')assert.equal(j.conclusion,'success','Failed source job '+j.name);
  if(found.every(j=>j?.conclusion==='success')&&needed.every(a=>artifacts.some(x=>x.name===a.name&&!x.expired)))break;
  if(n===59)throw Error('Selected evidence jobs or artifacts not ready');execFileSync('sleep',['10']);
 }
 const index=[],topics=[],supplemental=[];
 for(const req of needed){
  const j=jobs.find(x=>x.name===req.job),a=artifacts.find(x=>x.name===req.name);assert.equal(j.head_sha,evidenceCommit);assert.equal(j.conclusion,'success');assert.ok(a&&!a.expired&&a.workflow_run.head_sha===evidenceCommit&&a.workflow_run.id===evidenceRun);assert.match(a.digest,/^sha256:[a-f0-9]{64}$/);
  const zip=gh(api+'/artifacts/'+a.id+'/zip');assert.equal('sha256:'+hash(zip),a.digest);const target=join(dir,req.name);mkdirSync(target);const z=join(target,'archive.zip');writeFileSync(z,zip,{flag:'wx'});
  const entries=execFileSync('unzip',['-Z1',z],{encoding:'utf8'}).trim().split('\n');assert.ok(entries.length&&entries.every(p=>/^[a-zA-Z0-9._/-]+$/.test(p)&&!p.startsWith('/')&&!p.split('/').includes('..')&&!p.includes('\\')));assert.equal(new Set(entries).size,entries.length);
  execFileSync('unzip',['-q',z,'-d',target]);index.push({name:a.name,id:a.id,digest:a.digest,jobId:j.id});
  if(req.name.startsWith('candidate64-suite-')){
   const suite=req.name.slice('candidate64-suite-'.length),base=join(target,'candidate64-suite'),log=safeRead(join(base,'execution.log')).toString('utf8'),packet=JSON.parse(safeRead(join(base,'suite.json'))),c=JSON.parse(safeRead(join(target,'candidate64.json')));
   assert.equal(c.commit,evidenceCommit);assert.equal(c.baseline,426);assert.equal(c.target,490);assert.equal(c.reviewOnly,true);assert.equal(c.publicationApproved,false);assert.deepEqual(packet.projection,c.projection);
   for(const e of validateSuite(suite,log,packet,plan).filter(t=>selected.includes(t.id))){
    const b=safeRead(join(base,e.id+'.json')),t=JSON.parse(b);assert.equal(t.commit,evidenceCommit);assert.equal(t.id,e.id);assert.equal(t.suite,suite);assert.deepEqual(t.projection,c.projection);assert.equal(t.partialSuitePassed,true);assert.equal(t.fullAcceptanceApproved,false);assert.equal(t.publicationApproved,false);assert.equal(t.sourceDigest,sourceBinding(t.id).sourceDigest);assert.equal(t.logSha256,packet.logSha256);assert.deepEqual(t.sourceBindings,e.acceptanceBindings);assert.deepEqual(t.observedChecks,e.observedChecks);assert.deepEqual(t.remaining,e.remaining);topics.push({...t,receiptSha256:hash(b)});
   }
  }else if(req.name.startsWith('exact-setup-')){
   const mode=req.name.slice('exact-setup-'.length),log=safeRead(join(target,'setup.log')).toString('utf8'),rs=rows(log,'SETUP_PROJECT');assert.deepEqual(rs.map(x=>x.id).sort(),setupModes[mode]);for(const t of rs){assert.equal(t.sourceDigest,sourceBinding(t.id).sourceDigest);assert.equal(t.fullAcceptanceApproved,false);assert.equal(t.publicationApproved,false);assert.ok(t.checks.length&&t.remaining.length);supplemental.push({...t,kind:'exact-setup-project',logSha256:hash(log)});}
  }else{
   const id=req.name.slice('exact-learner-'.length),log=safeRead(join(target,'learner.log')).toString('utf8'),rs=rows(log,'LEARNER_RESULT');assert.equal(rs.length,1);const t=rs[0],binding=sourceBinding(id);assert.equal(t.id,id);assert.equal(t.learnerSha256,binding.assets['solution.ts']);assert.equal(t.positivePassed,true);assert.equal(t.negativePassed,true);assert.equal(t.publicationApproved,false);
   const checks=log.split(/\r?\n/).filter(l=>l.startsWith('{"id":')).map(l=>JSON.parse(l)).filter(x=>x.id===id&&Object.hasOwn(x,'wrongRejected'));assert.equal(checks.length,1);assert.equal(checks[0].wrongRejected,true);assert.equal(checks[0].correctAccepted,true);assert.equal(checks[0].learnerSha256,t.learnerSha256);assert.equal(checks[0].publicationApproved,false);supplemental.push({id,kind:'editable-learner',sourceDigest:binding.sourceDigest,wrongRejected:true,correctAccepted:true,logSha256:hash(log)});
  }
 }
 assert.deepEqual(topics.map(t=>t.id).sort(),selected.slice().sort());assert.equal(supplemental.length,(ms.includes('13.01')?5:0)+(ms.includes('13.02')?8:0));
 return {sourceCommit:process.env.GITHUB_SHA,evidenceCommit,evidenceRun,modules:ms,artifacts:index,topics:topics.sort((a,b)=>a.id.localeCompare(b.id)),supplemental,fullAcceptanceApproved:false,publicationApproved:false};
}
if(process.argv[1]&&realpathSync(process.argv[1])===realpathSync(fileURLToPath(import.meta.url))){
 const [group,out,...extra]=process.argv.slice(2);assert.ok(out&&!extra.length);const ms=({setup:modules.slice(0,2),advanced:modules.slice(2,4),supabase:modules.slice(4)})[group];assert.ok(ms);const dir=join(realpathSync(process.env.RUNNER_TEMP),'wave24-'+group);mkdirSync(dir);
 const e=collect(ms,dir);writeFileSync(out,JSON.stringify(e,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({group,topics:e.topics.length,artifacts:e.artifacts.length,supplemental:e.supplemental.length,fullAcceptanceApproved:false}));
}
