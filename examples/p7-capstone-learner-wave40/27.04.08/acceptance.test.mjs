import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.04.08 Production evidence predicate",{timeout:30000},async t=>{const x={build:true,security:true,rollback:true,restore:true,observability:true};assert.equal(solve(x),true);for(const k of Object.keys(x))assert.equal(solve({...x,[k]:false}),false);});
