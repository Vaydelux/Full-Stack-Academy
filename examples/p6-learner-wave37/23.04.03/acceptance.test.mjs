import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.04.03 Bounded safe retry",{timeout:25000},async t=>{
let n=0;assert.equal(await solve(async()=>{if(++n===1)throw Error('temporary');return 'ok';},true),'ok');assert.equal(n,2);n=0;await assert.rejects(solve(async()=>{n++;throw Error('failure');},false));assert.equal(n,1);
});
