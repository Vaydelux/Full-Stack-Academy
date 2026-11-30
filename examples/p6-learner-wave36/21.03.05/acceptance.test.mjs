import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("21.03.05 Recovery target decision",{timeout:25000},async t=>{
const x={backupAge:600,rpo:900,recovery:2400,rto:3600};assert.deepEqual(solve(x),{rpoMet:true,rtoMet:true});assert.deepEqual(solve({...x,backupAge:901,recovery:3601}),{rpoMet:false,rtoMet:false});
});
