import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.04.03 Release and rollback policy",{timeout:30000},async t=>{const x={candidate:'new',previous:'old',approved:true,health:true,compatible:true,smoke:true};assert.deepEqual(solve(x),{action:'promote',active:'new'});assert.deepEqual(solve({...x,approved:false}),{action:'hold',active:'old'});assert.deepEqual(solve({...x,health:false}),{action:'rollback',active:'old'});});
