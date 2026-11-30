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
test("17.02.03 Notification provider adapter",{timeout:20000},async t=>{
const f=await localHttp(t,async(req,res)=>{const x=JSON.parse(await body(req));res.writeHead(['email','push'].includes(x.channel)?202:400).end();});assert.equal(await solve(f.request,'email'),true);assert.equal(await solve(f.request,'push'),true);assert.equal(await solve(f.request,'sms'),false);
});
