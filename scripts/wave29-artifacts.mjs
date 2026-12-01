/** Download only the exact approved job artifact; no external input or publication. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const api='repos/Vaydelux/Full-Stack-Academy/actions';
export const sources=Object.freeze({
 candidate:{run:46487289034,head:'5fbd3ce3de62320c7fdc1829365bb2a421b7b56b',job:'prepare',name:'wave28-detached-candidate',id:15410312758,digest:'sha256:7fc330c71d577355ca874b7144c37d634e516f48ce6141093a2d96b00af26d17',files:['candidate.json','candidate.patch']},
 runtime:{run:46484090547,head:'c27d33849a12fbdf88a48d03927e2f2bacf944b5',job:'consolidate',name:'late-topic-summary-c27d33849a12fbdf88a48d03927e2f2bacf944b5',id:15408048561,digest:'sha256:2deacebfb569dfe156a23fe063ccb8394c30b5e1034ea7eca27da25681f200b4',files:['late-topic-summary.json']},
 browser:{run:46485869082,head:'03883ec5266fef37a6492f5aeb238badfd27048a',job:'consolidate',name:'late-reading-wave27-consolidated',id:15407944265,digest:'sha256:f0f2848523528e5dd3f0f560c4911661bc5267cd089f75da07cc2f3a932ad2e4',files:['reading-summary.json']}
});
export const hash=b=>createHash('sha256').update(b).digest('hex');
const gh=p=>execFileSync('gh',['api',p],{timeout:120000,maxBuffer:64*1024*1024}),json=p=>JSON.parse(gh(p));
export function download(key,dir){
 assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');assert.ok(Object.hasOwn(sources,key));const s=sources[key];
 const run=json(api+'/runs/'+s.run);assert.equal(run.head_sha,s.head);const jobs=json(api+'/runs/'+s.run+'/jobs?per_page=100').jobs.filter(j=>j.name===s.job);assert.equal(jobs.length,1);assert.equal(jobs[0].conclusion,'success');assert.equal(jobs[0].head_sha,s.head);
 const a=json(api+'/artifacts/'+s.id);assert.equal(a.name,s.name);assert.equal(a.digest,s.digest);assert.equal(a.expired,false);assert.equal(a.workflow_run.id,s.run);assert.equal(a.workflow_run.head_sha,s.head);
 const zip=gh(api+'/artifacts/'+s.id+'/zip');assert.equal('sha256:'+hash(zip),s.digest);mkdirSync(dir);const archive=join(dir,'archive.zip');writeFileSync(archive,zip,{flag:'wx'});
 assert.deepEqual(execFileSync('unzip',['-Z1',archive],{encoding:'utf8'}).trim().split('\n').sort(),s.files.slice().sort());
 const bodies={};for(const file of s.files){const body=execFileSync('unzip',['-p',archive,file],{maxBuffer:32*1024*1024});assert.ok(body.length);writeFileSync(join(dir,file),body,{flag:'wx'});bodies[file]=body;}
 return bodies;
}
if(process.argv[1]?.endsWith('/wave29-artifacts.mjs')){const [key,dir,...extra]=process.argv.slice(2);assert.ok(key&&dir&&!extra.length);download(key,dir);console.log(JSON.stringify({key,source:sources[key].head,artifactId:sources[key].id,sha256:sources[key].digest,publicationApproved:false}));}
