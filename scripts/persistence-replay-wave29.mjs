/** Fresh exact candidate wrapper replay, bounded by a fixed suite assignment. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,realpathSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawnSync,execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const [root,suite,out,...extra]=process.argv.slice(2);assert.ok(root&&suite&&out&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');assert.equal(process.version,'v24.11.1');assert.equal(realpathSync(root),realpathSync(process.cwd()));
const mod=await import(pathToFileURL(join(root,'scripts/remaining-persistence-provenance-wave28.mjs')).href),{suites,suiteFor,sourceBinding}=await import(pathToFileURL(join(root,'scripts/persistence-review-exercise.mjs')).href);
const ids=mod.remainingIds.filter(id=>suiteFor(id)===suite);assert.ok(Object.hasOwn(suites,suite)&&ids.length);const git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8',maxBuffer:16*1024*1024}).trim(),head=git('rev-parse','HEAD'),read=p=>readFileSync(join(root,p),'utf8'),hash=b=>createHash('sha256').update(b).digest('hex');
assert.equal(head,process.env.GITHUB_SHA);assert.equal(git('rev-parse','HEAD^'),'5fbd3ce3de62320c7fdc1829365bb2a421b7b56b');assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');
const receipt=JSON.parse(read(mod.remainingReceiptPath));mod.verifyRemainingProjection(receipt,read);
const rows=[];for(const id of ids){
 const meta=JSON.parse(read('src/content/lessons/'+id+'.meta.json'));assert.ok(mod.hasRemainingProvenance(meta,read));const slug='persistence-'+id.replaceAll('.','-'),test='labs/'+slug+'/solution.test.mjs',command='lab:'+slug;
 assert.equal(JSON.parse(read('package.json')).scripts[command],'node --test '+test);
 const run=spawnSync('npm',['run',command],{cwd:root,env:process.env,encoding:'utf8',timeout:2460000,maxBuffer:16*1024*1024});process.stdout.write(run.stdout??'');process.stderr.write(run.stderr??'');
 assert.ok(!run.error&&!run.signal);assert.equal(run.status,0,'Real candidate wrapper failed: '+id);assert.match(run.stdout,/# fail 0(?:\r?\n|$)/);assert.match(run.stdout,/# pass 1(?:\r?\n|$)/);
 rows.push({id,suite,sourceDigest:sourceBinding(id).sourceDigest,wrapperSha256:hash(read(test)),logSha256:hash(run.stdout),instructorWrapperPassed:true,fullAcceptanceApproved:false,publicationApproved:false});assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');
}
mod.verifyRemainingProjection(receipt,read);writeFileSync(out,JSON.stringify({schemaVersion:1,candidateCommit:head,sourceCommit:git('rev-parse','HEAD^'),projection:receipt.finalProjection,suite,topics:rows,publicationApproved:false},null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({suite,topics:rows.length,passed:true,publicationApproved:false}));
