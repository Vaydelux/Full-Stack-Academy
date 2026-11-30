import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.04.02 Exact-commit CI gate",{timeout:30000},async t=>{const s='a'.repeat(40),n=['lint','types','test'],r=n.map(name=>({name,commit:s,status:'passed'}));assert.equal(solve(n,r,s),true);assert.equal(solve(n,r.slice(1),s),false);assert.equal(solve(n,r,'b'.repeat(40)),false);});
