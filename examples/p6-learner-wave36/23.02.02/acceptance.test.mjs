import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.02.02 Versioned HTTP module projection",{timeout:25000},async t=>{
const f=await httpFixture(t,(req,res)=>res.writeHead(200,{'content-type':'application/json'}).end('{"id":"one","version":1,"private":"hidden"}'));assert.deepEqual(await solve(f.request),{id:'one',version:1});const b=await httpFixture(t,(req,res)=>res.writeHead(200,{'content-type':'application/json'}).end('{"id":"one","version":2}'));await assert.rejects(solve(b.request),assert.AssertionError);
});
