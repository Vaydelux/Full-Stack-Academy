import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {reserve} from '../../p6-quality/labs.mjs';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {serviceFixture,parent} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("19.01.05 Adapter projection",{timeout:20000},async t=>{
let calls=0;assert.deepEqual(await solve({read:async()=>{calls++;return {id:'one',secret:'hidden'};}}),{id:'one'});assert.equal(calls,1);const {db}=dbFixture(t);db.exec("CREATE TABLE items(id TEXT,secret TEXT); INSERT INTO items VALUES('one','hidden')");assert.deepEqual(await solve({read:async()=>db.prepare('SELECT * FROM items').get()}),{id:'one'});
});
