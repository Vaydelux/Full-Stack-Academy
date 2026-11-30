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
test("15.02.05 Signed claim verification",{timeout:20000},async t=>{
const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048}),claims={iss:'https://idp.invalid',aud:'academy',sub:'one',exp:200},bytes=Buffer.from(JSON.stringify(claims)),sig=sign('sha256',bytes,privateKey);assert.equal(solve(publicKey,bytes,sig,100),true);assert.equal(solve(publicKey,bytes,sig,200),false);assert.equal(solve(publicKey,Buffer.from(JSON.stringify({...claims,aud:'foreign'})),sig,100),false);
});
