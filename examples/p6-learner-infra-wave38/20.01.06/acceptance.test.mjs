import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture} from '../docker.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("20.01.06 Nonroot readonly",{timeout:90000},async t=>{assert.deepEqual(solve(fixture),[10001,true,'denied']);});
