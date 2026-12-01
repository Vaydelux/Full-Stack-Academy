import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.05.03 Decision tradeoffs",{timeout:30000},async t=>{const x={decision:'module',alternatives:['service','serverless'],tradeoffs:{operational:'one deploy',coupling:'shared release',scale:'vertical'}};assert.equal(solve(x),true);assert.equal(solve({...x,alternatives:['service','service']}),false);assert.equal(solve({...x,tradeoffs:{}}),false);});
