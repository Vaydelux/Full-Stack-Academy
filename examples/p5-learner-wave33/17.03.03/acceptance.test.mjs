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
test("17.03.03 Presence lease query",{timeout:20000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE presence(tenant TEXT,user TEXT,expires INTEGER); INSERT INTO presence VALUES('alpha','u1',150),('alpha','u2',130),('beta','u3',150)");assert.deepEqual(solve(db,'alpha',140),['u1']);assert.deepEqual(solve(db,'alpha',150),[]);
});
