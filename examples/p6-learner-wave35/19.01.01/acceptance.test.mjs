import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {reserve} from '../../p6-quality/labs.mjs';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {serviceFixture,parent} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("19.01.01 Conditional stock reservation",{timeout:20000},async t=>{
const {db}=dbFixture(t);db.exec('CREATE TABLE stock(qty INTEGER CHECK(qty>=0)); INSERT INTO stock VALUES(5)');const f=await httpFixture(t,(req,res)=>res.writeHead(solve(db,3)?200:409).end());assert.equal((await f.request('/')).status,200);assert.equal((await f.request('/')).status,409);assert.equal(db.prepare('SELECT qty FROM stock').get().qty,2);
});
