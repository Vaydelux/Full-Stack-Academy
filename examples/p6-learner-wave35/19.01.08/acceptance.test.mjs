import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {reserve} from '../../p6-quality/labs.mjs';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {serviceFixture,parent} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("19.01.08 Tests-first process result",{timeout:20000},async t=>{
const run=src=>spawnSync(process.execPath,['--input-type=module','-e',"import assert from 'node:assert/strict'; "+src+";assert.equal(reserve(5,6).ok,false);"],{encoding:'utf8',timeout:5000});const red=run('const reserve=(s,q)=>({ok:true,stock:s-q})'),green=run('const reserve=(s,q)=>({ok:q<=s,stock:q<=s?s-q:s})');assert.equal(solve(red),false);assert.equal(solve(green),true);assert.match(red.stderr,/AssertionError/);
});
