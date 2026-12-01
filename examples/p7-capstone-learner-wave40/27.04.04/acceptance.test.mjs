import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.04.04 Safe log projection",{timeout:30000},async t=>{const x={requestId:'req-1',route:'/tasks/:id',status:200,durationMs:12};assert.deepEqual(solve({...x,secret:'hidden'}),x);assert.throws(()=>solve({...x,route:'/tasks?token=synthetic'}));assert.throws(()=>solve({...x,durationMs:-1}));});
