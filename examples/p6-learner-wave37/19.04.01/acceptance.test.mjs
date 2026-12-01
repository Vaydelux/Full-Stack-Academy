import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("19.04.01 Bounded concurrent request workload",{timeout:25000},async t=>{
let calls=0,active=0,peak=0;const f=await httpFixture(t,async(req,res)=>{calls++;active++;peak=Math.max(peak,active);await delay(30);active--;res.end('ok');});assert.equal((await solve(f.request,20,4)).filter(x=>x===200).length,20);assert.equal(calls,20);assert.ok(peak>1&&peak<=4);
});
