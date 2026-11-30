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
test("17.02.08 Authenticated notification center",{timeout:20000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE n(id TEXT,tenant TEXT,user TEXT,title TEXT); INSERT INTO n VALUES('a','alpha','u1','Private'),('b','alpha','u2','Other')");const f=await localHttp(t,(req,res)=>solve(db,req,res));assert.equal((await f.request('/')).status,401);const a=await f.request('/?user=u2',{headers:{authorization:'Bearer u1'}});assert.deepEqual((await a.json()).map(x=>x.id),['a']);
});
