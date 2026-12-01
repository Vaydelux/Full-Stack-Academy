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
test("17.01.08 Bounded activity feed recovery",{timeout:20000},async t=>{
const f=await streamFixture(t,{historyLimit:3});for(let i=0;i<5;i++)f.lab.publish('alpha','event-'+i);f.lab.publish('beta','private');assert.deepEqual(await solve(f,1,3),{snapshot:true,events:[]});assert.deepEqual((await solve(f,2,3)).events.map(x=>x.value),['event-2','event-3','event-4']);
});
