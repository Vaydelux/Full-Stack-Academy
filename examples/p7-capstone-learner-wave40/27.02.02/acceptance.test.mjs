import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.02.02 Dependency boundary",{timeout:30000},async t=>{const edges=[{from:'controller',to:'application'}],g={controller:['application'],application:[]};assert.equal(solve(edges,edges,g),true);assert.equal(solve([...edges,{from:'domain',to:'db'}],edges,g),false);assert.equal(solve(edges,edges,{...g,application:['controller']}),false);});
