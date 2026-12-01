import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("20.03.03 Health-gated traffic switch",{timeout:25000},async t=>{
let ready=false,active='old';const f=await httpFixture(t,(req,res)=>req.url==='/candidate'?res.writeHead(ready?200:503).end():res.end(active));assert.equal(await solve(f.request,()=>active='new'),false);assert.equal(await(await f.request('/')).text(),'old');ready=true;assert.equal(await solve(f.request,()=>active='new'),true);assert.equal(await(await f.request('/')).text(),'new');
});
