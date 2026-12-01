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
test("26.03.01 Data inventory",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec('CREATE TABLE inventory(id TEXT PRIMARY KEY,category TEXT,purpose TEXT,system TEXT,owner TEXT,days INT)');const x={id:'one',category:'contact',purpose:'account',system:'auth',owner:'identity',days:365};solve(db,x);assert.throws(()=>solve(db,{...x,id:'two',owner:''}));assert.equal(db.prepare('SELECT count(*) n FROM inventory').get().n,1);
});
