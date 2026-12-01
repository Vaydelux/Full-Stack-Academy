import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("20.03.08 Smoke-triggered rollback",{timeout:25000},async t=>{
let active='stable';const f=await httpFixture(t,(req,res)=>active==='candidate'?res.writeHead(503).end('unavailable'):res.end('stable'));assert.equal(await solve(f.request,x=>active=x),'stable');assert.equal(active,'stable');
});
