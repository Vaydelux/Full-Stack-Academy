import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.05.02 Measured local recovery",{timeout:30000},async t=>{let fail=true,calls=0;const f=await httpFixture(t,(q,s)=>{calls++;s.writeHead(fail?503:200).end();});assert.deepEqual(await solve(f.request,()=>fail=false),[503,200]);assert.equal(calls,2);});
