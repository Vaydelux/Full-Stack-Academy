import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac,randomBytes,createDecipheriv} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture as localHttp} from '../../p6-runtime/topic-local-fixture.mjs';
import {fixture,httpFixture as secureHttp,op,editor,admin,reader,other,fault} from '../../p7-runtime/topic-security-fixture.mjs';
import {mediaAllowed,retentionDecision} from '../../p7-platforms/labs.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("26.03.03 Consent revocation",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec('CREATE TABLE consent(tenant TEXT,user TEXT,purpose TEXT,granted INT,updated INT,PRIMARY KEY(tenant,user,purpose))');solve(db,'alpha','u1','marketing',1,100);solve(db,'alpha','u1','marketing',0,200);assert.equal(solve(db,'alpha','u1','marketing',1,150),0);assert.equal(db.prepare('SELECT granted FROM consent').get().granted,0);
});
