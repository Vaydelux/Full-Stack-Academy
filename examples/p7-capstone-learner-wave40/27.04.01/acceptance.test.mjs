import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.04.01 Environment boundary",{timeout:30000},async t=>{const x={DATABASE_URL:'postgres://fixture',AUTH_SECRET:'synthetic',PUBLIC_ORIGIN:'https://academy.invalid'};assert.equal(solve(x),true);assert.throws(()=>solve({...x,AUTH_SECRET:''}));assert.throws(()=>solve({...x,PUBLIC_ORIGIN:'http://public.invalid'}));});
