/** All existing offline gates, partitioned into three isolated jobs. test:labs has dedicated required jobs. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {assertP1Checkout} from './p1-publication-review.mjs';
import {requireReleaseNodeRuntime} from './release-runtime.mjs';
import {remainingReceiptPath,verifyRemainingProjection} from './remaining-persistence-provenance-wave28.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),read=p=>readFileSync(join(root,p),'utf8'),[shard,...extra]=process.argv.slice(2);assert.ok(['0','1','2'].includes(shard)&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');requireReleaseNodeRuntime(process.version);assertP1Checkout(root,{reviewOnly:true,expectedHead:process.env.GITHUB_SHA});verifyRemainingProjection(JSON.parse(read(remainingReceiptPath)),read);
const block=read('scripts/verify-offline.mjs').match(/const steps = \[([\s\S]*?)\];/)?.[1];assert.ok(block);const lines=block.trim().split('\n').map(s=>s.trim());const steps=lines.map(l=>{const m=l.match(/^'([a-z0-9:-]+)',$/);assert.ok(m,'Offline gate format drift');return m[1];});assert.equal(new Set(steps).size,steps.length);assert.equal(steps.filter(s=>s==='test:labs').length,1);const assigned=steps.filter(s=>s!=='test:labs').filter((_,i)=>i%3===Number(shard));assert.ok(assigned.length>=25);const pkg=JSON.parse(read('package.json'));for(const name of assigned){assert.ok(Object.hasOwn(pkg.scripts,name));console.log('OFFLINE GATE '+name);execFileSync('npm',['run',name],{cwd:root,env:process.env,stdio:'inherit',timeout:2400000});assertP1Checkout(root,{reviewOnly:true,expectedHead:process.env.GITHUB_SHA});}console.log(JSON.stringify({shard,passed:assigned,totalOriginalSteps:steps.length,labStepDelegatedToRequiredJobs:true,publicationApproved:false}));
