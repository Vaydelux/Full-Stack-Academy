import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture} from '../docker.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("20.01.07 Hardening inspection",{timeout:90000},async t=>{assert.deepEqual(solve(fixture),[]);assert.ok(fixture.inspect().HostConfig.CapDrop.includes('ALL'));});
