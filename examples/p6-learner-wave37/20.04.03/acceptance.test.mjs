import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("20.04.03 Certificate validity predicate",{timeout:25000},async t=>{
const cert={notBefore:100,notAfter:200,hostname:'academy.invalid'};assert.equal(solve(cert,150,'academy.invalid'),true);assert.equal(solve(cert,200,'academy.invalid'),false);assert.equal(solve(cert,99,'academy.invalid'),false);assert.equal(solve(cert,150,'foreign.invalid'),false);
});
