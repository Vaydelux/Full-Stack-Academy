import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("20.03.04 Independent readiness and health",{timeout:25000},async t=>{
let healthy=false;const f=await httpFixture(t,(req,res)=>res.writeHead(req.url==='/health'||healthy?200:503).end());assert.deepEqual(await solve(f.request),{live:true,ready:false});healthy=true;assert.deepEqual(await solve(f.request),{live:true,ready:true});
});
