import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("19.04.05 Fault observation rate",{timeout:25000},async t=>{
let n=0;const f=await httpFixture(t,(req,res)=>res.writeHead(++n%4===0?503:200).end());assert.deepEqual(await solve(f.request,20),{failed:5,rate:.25});assert.equal(n,20);
});
