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
test("15.03.02 Mutation origin and token policy",{timeout:20000},async t=>{
const key=randomBytes(32),origin='https://academy.invalid';assert.equal(solve(origin,origin,key,key),true);assert.equal(solve('https://foreign.invalid',origin,key,key),false);assert.equal(solve(origin,origin,Buffer.alloc(1),key),false);assert.equal(solve(origin,origin,randomBytes(32),key),false);
});
