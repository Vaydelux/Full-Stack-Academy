import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac,randomBytes,createDecipheriv} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture as localHttp} from '../../p6-runtime/topic-local-fixture.mjs';
import {fixture,httpFixture as secureHttp,op,editor,admin,reader,other,fault} from '../../p7-runtime/topic-security-fixture.mjs';
import {mediaAllowed,retentionDecision} from '../../p7-platforms/labs.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("25.02.07 Fallback under budget",{timeout:25000},async t=>{
const a={id:'a',healthy:false,cost:3},b={id:'b',healthy:true,cost:2};assert.equal(solve(a,b,2),'b');assert.equal(solve(a,b,1),null);assert.equal(solve({...a,healthy:true},b,3),'a');
});
