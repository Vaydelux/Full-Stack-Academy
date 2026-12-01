/** Stronger source-bound suite receipts; deliberately preserve manual obligations. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {suites,verifySuiteLog,sourceBinding} from './persistence-review-exercise.mjs';
import {buildPersistencePlan} from './persistence-release-plan.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),read=p=>readFileSync(join(root,p),'utf8'),hash=b=>createHash('sha256').update(b).digest('hex');
export function assembleSuite(suite,log,plan,bind=sourceBinding){
 const verified=verifySuiteLog(suite,log,bind);
 const topics=verified.topics.map(row=>{
  const topic=plan.modules.flatMap(m=>m.topics).find(t=>t.id===row.id);assert.ok(topic);
  const checks=log.split(/\r?\n/).map(l=>l.replace(/^# /,'')).filter(l=>/^(TOPIC|SETUP_TOPIC|ADVANCED_TOPIC|API_TOPIC|RLS_TOPIC) /.test(l)).map(l=>JSON.parse(l.slice(l.indexOf(' ')+1))).find(r=>r.id===row.id);
  assert.ok(checks);
  return {...row,acceptanceBindings:topic.bindings,observedChecks:checks.checks??['actual instructor and starter behavior'],positivePassed:checks.positivePassed??null,negativePassed:checks.negativePassed??null,fullAcceptanceApproved:false};
 });
 return {suite,topics,logSha256:hash(log),publicationApproved:false,runtimeQualified:false};
}
export function mergeReceipts(receipts){
 assert.deepEqual(receipts.map(r=>r.suite).sort(),Object.keys(suites).sort());
 const topics=receipts.flatMap(r=>{assert.equal(r.publicationApproved,false);assert.equal(r.runtimeQualified,false);assert.deepEqual(r.topics.map(t=>t.id).sort(),[...suites[r.suite]].sort());return r.topics;});
 assert.equal(topics.length,64);assert.equal(new Set(topics.map(t=>t.id)).size,64);
 assert.ok(topics.every(t=>t.fullAcceptanceApproved===false&&t.observedChecks.length>0&&Object.keys(t.acceptanceBindings).length===6));
 const modules=Array.from({length:8},(_,i)=>((i<4?'13':'14')+'.0'+(i%4+1))).map(id=>{const records=topics.filter(t=>t.id.startsWith(id+'.')).sort((a,b)=>a.id.localeCompare(b.id));assert.equal(records.length,8);return {id,topics:records,publicationApproved:false};});
 return {modules,topics:64,fullyAcceptedTopics:0,publicationApproved:false};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [mode,arg,out,...extra]=process.argv.slice(2);assert.ok(out&&!extra.length&&process.env.GITHUB_ACTIONS==='true');
 const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024}).trim(),head=git('rev-parse','HEAD');assert.equal(head,process.env.GITHUB_SHA);assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');
 if(mode==='--merge'){
  const receipts=Object.keys(suites).map(s=>JSON.parse(readFileSync(join(arg,'p4-wave14-'+s+'-'+head,'receipt.json'),'utf8')));
  for(const r of receipts){assert.equal(r.commit,head);for(const b of r.dependencies)assert.equal(hash(readFileSync(join(root,b.path))),b.sha256);for(const t of r.topics)for(const [p,h] of Object.entries(t.acceptanceBindings))assert.equal(hash(readFileSync(join(root,p))),h);}
  const merged=mergeReceipts(receipts);writeFileSync(out,JSON.stringify({commit:head,...merged},null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({topics:merged.topics,modules:merged.modules.length,fullyAcceptedTopics:0,publicationApproved:false}));
 }else{
  assert.ok(Object.hasOwn(suites,mode));const log=readFileSync(arg,'utf8'),plan=buildPersistencePlan(JSON.parse(read('data/curriculum.json')),read),r=assembleSuite(mode,log,plan);
  const paths=git('ls-files','examples/p4-runtime','examples/p5-distributed-runtime','examples/p4-prisma-setup','examples/p4-prisma-data','examples/p4-prisma-advanced','examples/p4-prisma-supabase-integration','examples/p4-supabase-architecture','examples/p4-supabase-auth','examples/p4-supabase-rls','examples/p4-supabase-storage-realtime','scripts/qualify-prisma-topic-data.sh','scripts/qualify-supabase-local.sh','scripts/persistence-review-exercise.mjs','scripts/p4-wave14-receipts.mjs','scripts/p4-safe-diagnostic.mjs','scripts/configure-disposable-auth.py','.github/workflows/p4-wave14.yml').split('\n').filter(Boolean).sort();
  const dependencies=paths.map(path=>({path,sha256:hash(readFileSync(join(root,path)))}));
  writeFileSync(out,JSON.stringify({commit:head,...r,dependencies},null,2)+'\n',{flag:'wx'});
 }
}
