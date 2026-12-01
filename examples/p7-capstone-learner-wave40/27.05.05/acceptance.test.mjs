import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.05.05 Operating cost sensitivity",{timeout:30000},async t=>{const x={compute:20,db:15,storage:3,egress:5};assert.equal(solve(x),43);assert.equal(solve({...x,egress:20}),58);assert.throws(()=>solve({...x,egress:-1}));});
