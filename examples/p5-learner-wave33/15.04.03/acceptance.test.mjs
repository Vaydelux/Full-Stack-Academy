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
test("15.04.03 Bounded key rotation verification",{timeout:20000},async t=>{
const old=randomBytes(32),next=randomBytes(32),body=Buffer.from('synthetic'),signature=k=>createHmac('sha256',k).update(body).digest();assert.equal(solve([old,next],body,signature(old)),true);assert.equal(solve([next],body,signature(old)),false);assert.equal(solve([next],body,signature(next)),true);
});
