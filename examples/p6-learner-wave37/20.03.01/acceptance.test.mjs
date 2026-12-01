import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("20.03.01 Staging-only approval predicate",{timeout:25000},async t=>{
const x={environment:'staging',approved:true,commit:'a'.repeat(40)};assert.equal(solve(x),true);assert.equal(solve({...x,environment:'production'}),false);assert.equal(solve({...x,approved:false}),false);assert.equal(solve({...x,commit:'bad'}),false);
});
