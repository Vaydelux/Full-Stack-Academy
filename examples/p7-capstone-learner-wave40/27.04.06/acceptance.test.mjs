import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.04.06 Observed performance gate",{timeout:30000},async t=>{const limits={p95Budget:20,errorBudget:0};assert.equal(solve([{ms:10,ok:true},{ms:14,ok:true}],limits).pass,true);assert.equal(solve([{ms:10,ok:true},{ms:30,ok:false}],limits).pass,false);});
