import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("20.04.02 Bounded reverse proxy adapter",{timeout:25000},async t=>{
let healthy=true;const upstream=await httpFixture(t,(req,res)=>res.writeHead(healthy?200:503).end('upstream')),f=await httpFixture(t,solve(upstream.request));assert.equal(await(await f.request('/')).text(),'upstream');healthy=false;assert.equal((await f.request('/')).status,503);
});
