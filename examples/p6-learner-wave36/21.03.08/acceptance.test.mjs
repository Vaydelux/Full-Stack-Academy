import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("21.03.08 Incident recovery observation",{timeout:25000},async t=>{
let healthy=true,n=0;const f=await httpFixture(t,(_req,res)=>{n++;res.writeHead(healthy?200:503).end();});assert.deepEqual(await solve(f.request,()=>healthy=false,()=>healthy=true),[200,503,200]);assert.equal(n,3);
});
