import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("20.02.08 Workflow safeguards inspection",{timeout:25000},async t=>{
const s=readFileSync(new URL('../../../.github/workflows/late-topic-exercises.yml',import.meta.url),'utf8');assert.equal(solve(s),true);assert.equal(solve(s.replaceAll('persist-credentials: false','persist-credentials: true')),false);
});
