import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("20.02.01 Complete CI matrix",{timeout:25000},async t=>{
const sha='a'.repeat(40),required=['lint','types','test'],rows=required.map(name=>({name,commit:sha,status:'passed'}));assert.equal(solve(required,rows,sha),true);assert.equal(solve(required,rows.slice(1),sha),false);assert.equal(solve(required,[...rows,rows[0]],sha),false);
});
