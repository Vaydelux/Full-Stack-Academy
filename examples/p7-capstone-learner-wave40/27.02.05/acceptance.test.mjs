import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.02.05 Synthetic signed claims",{timeout:30000},async t=>{const k=randomBytes(32),b=Buffer.from(JSON.stringify({iss:'https://fixture.invalid',aud:'academy',sub:'u1',exp:200})),sig=createHmac('sha256',k).update(b).digest();assert.equal(solve(k,b,sig,100),true);assert.equal(solve(k,b,sig,200),false);assert.equal(solve(k,Buffer.concat([b,Buffer.from(' ')]),sig,100),false);});
