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
test("17.01.05 Stream lifecycle cleanup",{timeout:20000},async t=>{
const f=await streamFixture(t),a=await f.request('/events?tenant=alpha'),b=await f.request('/events?tenant=beta',f.lab.tokens.beta);assert.equal(f.lab.streamCount(),2);assert.equal(await solve([a,b]),2);const end=Date.now()+3000;while(f.lab.streamCount()){assert.ok(Date.now()<end);await delay(20);}
});
