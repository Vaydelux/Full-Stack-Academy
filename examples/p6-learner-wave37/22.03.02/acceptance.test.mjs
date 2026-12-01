import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("22.03.02 Two-tier cache population",{timeout:25000},async t=>{
const a=new Map(),b=new Map([['one','cached']]);assert.equal(solve(a,b,'one'),'cached');assert.equal(a.get('one'),'cached');b.clear();assert.equal(solve(a,b,'one'),'cached');assert.equal(solve(a,b,'missing'),null);
});
