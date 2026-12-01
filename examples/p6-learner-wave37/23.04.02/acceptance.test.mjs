import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.04.02 Service endpoint replacement",{timeout:25000},async t=>{
const a=await httpFixture(t,(req,res)=>res.end('a')),b=await httpFixture(t,(req,res)=>res.end('b')),registry={current:a},request=solve(registry);assert.equal(await request(),'a');registry.current=b;assert.equal(await request(),'b');
});
