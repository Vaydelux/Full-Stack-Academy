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
test("17.02.07 Conditional delivery claim",{timeout:20000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE delivery(id TEXT,status TEXT,attempts INTEGER,next_at INTEGER); INSERT INTO delivery VALUES('d1','retry',1,200)");assert.equal(solve(db,'d1',199),0);assert.equal(solve(db,'d1',200),1);assert.equal(solve(db,'d1',200),0);assert.equal(db.prepare('SELECT attempts FROM delivery').get().attempts,2);
});
