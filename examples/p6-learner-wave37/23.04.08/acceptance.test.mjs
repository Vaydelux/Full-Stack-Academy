import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.04.08 Distributed design review",{timeout:25000},async t=>{
const graph={api:['orders'],orders:['broker'],broker:[]},x={partitionTest:true,brokerTest:true,diagram:true};assert.equal(solve(graph,x),true);assert.equal(solve(graph,{...x,partitionTest:false}),false);assert.equal(solve({...graph,broker:['api']},x),false);
});
