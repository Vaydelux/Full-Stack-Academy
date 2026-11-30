import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("22.03.04 Round-robin loopback routing",{timeout:25000},async t=>{
const a=await httpFixture(t,(req,res)=>res.end('a')),b=await httpFixture(t,(req,res)=>res.end('b')),f=await httpFixture(t,solve([a,b]));const x=[];for(let i=0;i<4;i++)x.push(await(await f.request('/')).text());assert.deepEqual(x,['a','b','a','b']);
});
