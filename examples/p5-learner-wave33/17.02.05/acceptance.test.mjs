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
test("17.02.05 Active tenant fan-out",{timeout:20000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE member(tenant TEXT,user TEXT,active INTEGER); CREATE TABLE inbox(tenant TEXT,user TEXT,event TEXT,PRIMARY KEY(tenant,user,event)); INSERT INTO member VALUES('alpha','u1',1),('alpha','u2',1),('alpha','u3',0),('beta','u4',1)");assert.equal(solve(db,'alpha','one'),2);assert.equal(solve(db,'alpha','one'),0);assert.equal(db.prepare('SELECT count(*) n FROM inbox').get().n,2);
});
