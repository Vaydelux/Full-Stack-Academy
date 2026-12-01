import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("19.04.07 Stable shard assignment",{timeout:25000},async t=>{
const ids=Array.from({length:60},(_,i)=>'topic-'+i),first=ids.map(x=>solve(x,3));assert.deepEqual(ids.map(x=>solve(x,3)),first);assert.ok(first.every(x=>x>=0&&x<3));assert.equal(new Set(first).size,3);
});
