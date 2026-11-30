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
test("26.03.07 Control evidence register",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec('CREATE TABLE control(id TEXT,owner TEXT,evidence TEXT,reviewed INT)');solve(db,{id:'one',owner:'ops',evidence:'synthetic'});assert.equal(db.prepare('SELECT reviewed FROM control').get().reviewed,0);assert.throws(()=>solve(db,{id:'two',owner:'',evidence:'synthetic'}));
});
