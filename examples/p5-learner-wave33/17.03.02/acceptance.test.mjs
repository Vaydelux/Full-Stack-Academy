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
test("17.03.02 Compare-and-swap document save",{timeout:20000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE note(id TEXT,body TEXT,version INTEGER); INSERT INTO note VALUES('n1','base',1)");assert.equal(solve(db,'n1','first',1),1);assert.equal(solve(db,'n1','stale',1),0);assert.equal(db.prepare('SELECT body FROM note').get().body,'first');
});
