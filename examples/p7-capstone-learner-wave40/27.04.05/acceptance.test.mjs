import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.04.05 Topology hardening review",{timeout:30000},async t=>{const x=[{name:'db',kind:'database',public:true,secretInConfig:true,backupVerified:false}];assert.ok(solve(x).length>=3);assert.deepEqual(solve([{...x[0],public:false,secretInConfig:false,backupVerified:true}]),[]);});
