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
test("17.01.03 Replay cursor status handling",{timeout:20000},async t=>{
const f=await streamFixture(t,{historyLimit:2});for(const x of ['a','b','c'])f.lab.publish('alpha',x);const ok=await f.request('/events?tenant=alpha',undefined,2);try{assert.equal(solve(ok),'resume');}finally{await ok.body.cancel();}assert.equal(solve(await f.request('/events?tenant=alpha',undefined,0)),'snapshot');assert.equal(solve(await f.request('/events?tenant=alpha',undefined,99)),'invalid');
});
