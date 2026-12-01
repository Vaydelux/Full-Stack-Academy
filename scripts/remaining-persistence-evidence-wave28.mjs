/** Fetch only exact successful job artifacts, independently of failed/unfinished siblings. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,lstatSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {evidenceSources,hash,supplementalIds} from './remaining-persistence-provenance-wave28.mjs';
import {sourceBinding} from './persistence-review-exercise.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),api='repos/Vaydelux/Full-Stack-Academy/actions',head=process.env.GITHUB_SHA;
const [out,...extra]=process.argv.slice(2);assert.ok(out&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');
const git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024}),gh=p=>execFileSync('gh',['api',p],{timeout:120000,maxBuffer:32*1024*1024}),json=p=>JSON.parse(gh(p));
assert.equal(git('rev-parse','HEAD').trim(),head);git('merge-base','--is-ancestor',evidenceSources[0].head,head);
const allowed=new Set(['scripts/late-reading-wave26.mjs','.github/workflows/late-reading-wave27.yml','scripts/late-reading-consolidate-wave27.mjs','examples/p4-runtime/prisma/topic-data/advanced-project-wave26.mjs','scripts/prisma-advanced-wave27.sh','examples/p4-runtime/prisma/topic-data/advanced-extra-wave27.mjs','.github/workflows/prisma-advanced-wave27.yml','docs/qualification-wave-27.md','scripts/remaining-persistence-provenance-wave28.mjs','scripts/remaining-persistence-project-wave28.mjs','scripts/remaining-persistence-evidence-wave28.mjs','scripts/prepare-persistence-wave28.mjs','scripts/remaining-persistence-lab-wave28.mjs','scripts/remaining-persistence-browser-wave28.mjs','scripts/verify-persistence-candidate-wave28.mjs','scripts/automated-release-provenance.mjs','examples/p4-foundations/scripts/verify-source.mjs','scripts/run-local-labs.mjs','eslint.config.mjs','.github/workflows/persistence-wave28.yml','docs/qualification-wave-28.md']);
for(const p of git('diff','--name-only',evidenceSources[0].head,head).trim().split('\n').filter(Boolean))assert.ok(allowed.has(p),'Unexpected source dependency drift '+p);
mkdirSync(out);const rows={};const supplemental=[];
for(const s of evidenceSources){
 const run=json(api+'/runs/'+s.run);assert.equal(run.head_sha,s.head);const jobs=json(api+'/runs/'+s.run+'/jobs?per_page=100').jobs.filter(j=>j.name===s.job);assert.equal(jobs.length,1);assert.equal(jobs[0].conclusion,'success');assert.equal(jobs[0].head_sha,s.head);
 const a=json(api+'/artifacts/'+s.id);assert.equal(a.name,s.name);assert.equal(a.digest,s.digest);assert.equal(a.expired,false);assert.equal(a.workflow_run.id,s.run);assert.equal(a.workflow_run.head_sha,s.head);
 const zip=gh(api+'/artifacts/'+s.id+'/zip');assert.equal('sha256:'+hash(zip),s.digest);const z=join(out,s.key+'.zip');writeFileSync(z,zip,{flag:'wx'});assert.equal(execFileSync('unzip',['-Z1',z],{encoding:'utf8'}).trim(),s.file);const body=execFileSync('unzip',['-p',z,s.file],{maxBuffer:16*1024*1024});assert.ok(body.length>0);writeFileSync(join(out,s.key+'.data'),body,{flag:'wx'});
 if(s.file.endsWith('.json'))rows[s.key]=JSON.parse(body);
 else{const lines=body.toString('utf8').split(/\r?\n/).filter(l=>l.startsWith('ADVANCED_PROJECT '));assert.equal(lines.length,1);const t=JSON.parse(lines[0].slice('ADVANCED_PROJECT '.length));assert.equal(t.commit,s.head);assert.equal(t.sourceDigest,sourceBinding(t.id).sourceDigest);assert.equal(t.fullAcceptanceApproved,false);assert.equal(t.publicationApproved,false);assert.ok(t.checks.length&&t.remaining.length);supplemental.push({...t,logSha256:hash(body)});}
}
assert.deepEqual(supplemental.sort((a,b)=>a.id.localeCompare(b.id)).map(t=>t.id),supplementalIds);
assert.deepEqual(rows.advanced.modules,['13.03','13.04']);assert.deepEqual(rows.supabase.modules,['14.01','14.02','14.03','14.04']);assert.equal(rows.advanced.topics.length+rows.supabase.topics.length,48);
writeFileSync(join(out,'evidence.json'),JSON.stringify({sourceCommit:head,setup:rows.setup,transport:rows.transport,setupSha256:hash(readFileSync(join(out,'setup.data'))),transportSha256:hash(readFileSync(join(out,'transport.data'))),packets:[rows.advanced,rows.supabase],supplemental},null,2)+'\n',{flag:'wx'});
console.log('Verified nine exact source artifacts; 64 base and five supplemental topic results.');
