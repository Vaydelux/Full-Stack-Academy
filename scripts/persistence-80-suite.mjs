/** Run the allowlisted suite once; validate each projected wrapper against exact evidence. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,realpathSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {verify80,extraIds,extraSuites} from './persistence-80-candidate.mjs';
import {suites,suiteFor,sourceBinding} from './persistence-review-exercise.mjs';
import {assembleSuite} from './p4-wave14-receipts.mjs';
import {buildPersistencePlan} from './persistence-release-plan.mjs';
import {nestedTestEnvironment} from './nested-test-environment.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),hash=b=>createHash('sha256').update(b).digest('hex'),enc=x=>JSON.stringify(x,null,2)+'\n';
function validateReceipt(f,id,receipt,log){
 assert.ok(extraIds.includes(id));assert.equal(receipt.commit,f.head);assert.deepEqual(receipt.projection,f.projection);
 assert.equal(receipt.suite,suiteFor(id));assert.equal(receipt.logSha256,hash(log));assert.equal(receipt.runtimeQualified,false);assert.equal(receipt.publicationApproved,false);
 const plan=buildPersistencePlan(JSON.parse(readFileSync(join(f.source,'data/curriculum.json'),'utf8')),p=>readFileSync(join(f.source,p),'utf8'));
 const expected=assembleSuite(receipt.suite,log,plan);assert.deepEqual(receipt.topics,expected.topics);
 const row=receipt.topics.find(t=>t.id===id);assert.ok(row);assert.equal(row.sourceDigest,sourceBinding(id).sourceDigest);assert.deepEqual(row.acceptanceBindings,f.records.find(r=>r.id===id).sourceBindings);assert.equal(row.fullAcceptanceApproved,false);assert.ok(row.remaining.length&&row.observedChecks.length);
 return row;
}
export function checkSuiteTopic(id){
 const f=verify80(root),dir=realpathSync(process.env.ACADEMY_PERSISTENCE_80_RECEIPT_DIR);assert.ok(dir.startsWith(realpathSync(process.env.RUNNER_TEMP)+'/'));
 for(const name of ['suite.json','execution.log']){const st=lstatSync(join(dir,name));assert.ok(st.isFile()&&!st.isSymbolicLink()&&st.size<=16*1024*1024);}
 const r=JSON.parse(readFileSync(join(dir,'suite.json'),'utf8')),log=readFileSync(join(dir,'execution.log'),'utf8'),row=validateReceipt(f,id,r,log);
 writeFileSync(join(dir,id+'.json'),enc({commit:f.head,projection:f.projection,id,suite:r.suite,sourceBindings:row.acceptanceBindings,sourceDigest:row.sourceDigest,logSha256:r.logSha256,observedChecks:row.observedChecks,remaining:row.remaining,partialSuitePassed:true,fullAcceptanceApproved:false,publicationApproved:false}),{flag:'wx'});
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const f=verify80(root),[suite,...rest]=process.argv.slice(2);assert.ok(extraSuites.includes(suite)&&!rest.length);
 const env=nestedTestEnvironment();env.ACADEMY_TOPIC_SUITE=suite;env.ACADEMY_SUPABASE_SUITE=suite.startsWith('supabase-')?suite.slice(9):'baseline';
 const dir=join(process.env.RUNNER_TEMP,'candidate80-suite');mkdirSync(dir);
 const args=[suite.startsWith('supabase')?'scripts/qualify-supabase-local.sh':'scripts/qualify-prisma-topic-data.sh'];
 if(suite.startsWith('supabase')){const serviceDir=join(process.env.RUNNER_TEMP,'candidate80-service');mkdirSync(serviceDir);args.push(serviceDir);}
 const run=spawnSync('bash',args,{cwd:f.source,env,encoding:'utf8',timeout:2400000,maxBuffer:16*1024*1024});
 process.stdout.write(run.stdout??'');process.stderr.write(run.stderr??'');assert.ok(!run.error&&!run.signal&&run.status===0,'Disposable suite failed');
 const log=run.stdout,plan=buildPersistencePlan(JSON.parse(readFileSync(join(f.source,'data/curriculum.json'),'utf8')),p=>readFileSync(join(f.source,p),'utf8')),r=assembleSuite(suite,log,plan);
 assert.deepEqual(r.topics.map(t=>t.id).sort(),[...suites[suite]].sort());
 writeFileSync(join(dir,'execution.log'),log,{flag:'wx'});writeFileSync(join(dir,'suite.json'),enc({commit:f.head,projection:f.projection,...r}),{flag:'wx'});
 const ids=suites[suite].filter(id=>extraIds.includes(id)).sort();assert.ok(ids.length);
 for(const id of ids){
  const child=spawnSync('npm',['run','lab:persistence-'+id.replaceAll('.','-')],{cwd:root,env:{...env,ACADEMY_PERSISTENCE_80_RECEIPT_DIR:dir},stdio:'inherit',timeout:60000});
  assert.ok(!child.error&&!child.signal&&child.status===0);assert.ok(lstatSync(join(dir,id+'.json')).isFile(),'Missing wrapper receipt '+id);
 }
 verify80(root);console.log(JSON.stringify({suite,topics:ids,partialSuitePassed:true,publicationApproved:false}));
}
