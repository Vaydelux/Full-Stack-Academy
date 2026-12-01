import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("19.04.02 Tail latency threshold",{timeout:25000},async t=>{
const x=Array.from({length:100},(_,i)=>({ms:i<95?20:100,ok:true})),limits={p95Budget:20,errorBudget:0};assert.equal(solve(x,limits).p95,20);assert.equal(solve([...x,{ms:900,ok:true}],limits).pass,false);
});
