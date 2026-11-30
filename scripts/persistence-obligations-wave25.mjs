/** Source-bound remaining obligations from successful Wave 24 packet artifacts. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,lstatSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {buildPersistencePlan} from './persistence-release-plan.mjs';
import {sourceBinding} from './persistence-review-exercise.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),read=p=>readFileSync(join(root,p),'utf8'),hash=b=>createHash('sha256').update(b).digest('hex'),run=46479451596,head='10f559b519ece6c759f899ba34e4fea67ed3b5d7',api='repos/Vaydelux/Full-Stack-Academy/actions';
const sources=[{group:'advanced',id:15405883561,digest:'sha256:76d8af8981f8d2777240a3d4bc93c0f7d531462b8a5b20e764ef4a9f27b3d4c2',modules:['13.03','13.04']},{group:'supabase',id:15406697677,digest:'sha256:8fcb61a3ac2347fba52dd9a41ef3c7253dfa413d5271397591bc86e2215db2cb',modules:['14.01','14.02','14.03','14.04']}];
const gh=p=>execFileSync('gh',['api',p],{timeout:120000,maxBuffer:32*1024*1024}),json=p=>JSON.parse(gh(p));
const [out,...extra]=process.argv.slice(2);assert.ok(out&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');
const status=json(api+'/runs/'+run),jobs=json(api+'/runs/'+run+'/jobs?per_page=100').jobs;assert.equal(status.head_sha,head);assert.equal(status.conclusion,'success');assert.ok(jobs.every(j=>j.conclusion==='success'));
const plan=buildPersistencePlan(JSON.parse(read('data/curriculum.json')),read),topics=[];
for(const s of sources){
 const a=json(api+'/artifacts/'+s.id);assert.equal(a.name,'wave24-remaining-'+s.group);assert.equal(a.digest,s.digest);assert.equal(a.expired,false);assert.equal(a.workflow_run.head_sha,head);assert.equal(a.workflow_run.id,run);
 const zip=gh(api+'/artifacts/'+s.id+'/zip');assert.equal('sha256:'+hash(zip),s.digest);const dir=join(process.env.RUNNER_TEMP,'obligations-'+s.group);mkdirSync(dir);const z=join(dir,'packet.zip');writeFileSync(z,zip,{flag:'wx'});assert.equal(execFileSync('unzip',['-Z1',z],{encoding:'utf8'}).trim(),'remaining.json');execFileSync('unzip',['-q',z,'-d',dir]);const p=join(dir,'remaining.json'),st=lstatSync(p);assert.ok(st.isFile()&&!st.isSymbolicLink()&&st.size<16*1024*1024);const packet=JSON.parse(readFileSync(p));
 assert.equal(packet.sourceCommit,head);assert.deepEqual(packet.modules,s.modules);assert.equal(packet.fullAcceptanceApproved,false);assert.equal(packet.publicationApproved,false);
 const expected=plan.modules.filter(m=>s.modules.includes(m.id)).flatMap(m=>m.topics);
 assert.deepEqual(packet.topics.map(t=>t.id).sort(),expected.map(t=>t.id).sort());
 for(const t of packet.topics){
  const expectedTopic=expected.find(x=>x.id===t.id);assert.deepEqual(t.sourceBindings,expectedTopic.bindings);assert.equal(t.sourceDigest,sourceBinding(t.id).sourceDigest);assert.equal(t.partialSuitePassed,true);assert.equal(t.fullAcceptanceApproved,false);assert.ok(t.remaining.length&&t.observedChecks.length);
  topics.push({id:t.id,title:expectedTopic.title,suite:t.suite,sourceDigest:t.sourceDigest,observedChecks:t.observedChecks,remaining:t.remaining.map(text=>({requirement:text,status:'open'})),fullAcceptanceApproved:false});
 }
}
assert.equal(topics.length,48);assert.equal(new Set(topics.map(t=>t.id)).size,48);
const modules=Object.fromEntries([...new Set(topics.map(t=>t.id.slice(0,5)))].sort().map(m=>{const rows=topics.filter(t=>t.id.startsWith(m+'.'));assert.equal(rows.length,8);return [m,{topics:rows.length,openObligations:rows.reduce((n,t)=>n+t.remaining.length,0),receipts:rows}];}));
const summary={schemaVersion:1,commit:process.env.GITHUB_SHA,sourceRun:run,sourceArtifacts:sources,modules,topics:48,openObligations:topics.reduce((n,t)=>n+t.remaining.length,0),fullAcceptanceApproved:false,publicationApproved:false};
writeFileSync(out,JSON.stringify(summary,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({topics:48,modules:6,openObligations:summary.openObligations,publicationApproved:false}));
