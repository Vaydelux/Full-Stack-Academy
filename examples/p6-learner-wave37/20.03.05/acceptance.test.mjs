import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("20.03.05 Digest-bound rollback selection",{timeout:25000},async t=>{
const a=createHash('sha256').update('build-a').digest('hex'),b=createHash('sha256').update('build-b').digest('hex'),v=new Map([['a',a],['b',b]]);assert.equal(solve(v,'a',a),'a');assert.throws(()=>solve(v,'a',b),assert.AssertionError);
});
