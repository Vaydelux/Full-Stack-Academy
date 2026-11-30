import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture} from '../docker.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("20.01.01 Image identity",{timeout:90000},async t=>{const x=solve(fixture);assert.ok(x.layers>1);assert.equal(x.match,true);});
