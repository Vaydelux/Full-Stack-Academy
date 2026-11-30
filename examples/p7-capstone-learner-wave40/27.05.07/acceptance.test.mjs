import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.05.07 Upgrade plan gate",{timeout:30000},async t=>{const x={from:'24.11',to:'24.12',tests:['unit','integration','smoke'],rollback:'restore lockfile'};assert.equal(solve(x),true);assert.equal(solve({...x,rollback:''}),false);assert.equal(solve({...x,tests:['unit']}),false);});
