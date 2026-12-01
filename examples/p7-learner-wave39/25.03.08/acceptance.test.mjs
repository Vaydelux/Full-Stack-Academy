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
test("25.03.08 Authorized map endpoint",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE place(id TEXT,tenant TEXT,lat REAL); INSERT INTO place VALUES('a','alpha',14.6),('b','beta',14.6)");const f=await localHttp(t,(q,s)=>solve(db,q,s));assert.equal((await f.request('/?lat=14.6')).status,401);assert.deepEqual((await(await f.request('/?lat=14.6',{headers:{authorization:'Bearer alpha'}})).json()).map(x=>x.id),['a']);
});
