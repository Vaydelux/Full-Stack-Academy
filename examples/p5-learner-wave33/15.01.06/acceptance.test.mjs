import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes,generateKeyPairSync,sign,createHmac} from 'node:crypto';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {fixture,httpFixture,op,editor,reader,admin,other,fault} from '../../p7-runtime/topic-security-fixture.mjs';
import {openWorkspace} from '../../p7-runtime/workspace.mjs';
import {dbFixture,httpFixture as localHttp,body} from '../../p6-runtime/topic-local-fixture.mjs';
import {streamFixture,frames} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("15.01.06 Fail-closed secret configuration",{timeout:20000},async t=>{
assert.throws(()=>solve({}),/Missing required secret/);assert.throws(()=>solve({APP_SECRET:'short'}),/Missing required secret/);const secret=randomBytes(32).toString('hex');assert.match(solve({APP_SECRET:secret}),/^[a-f0-9]{64}$/);assert.notEqual(solve({APP_SECRET:secret}),secret);
});
