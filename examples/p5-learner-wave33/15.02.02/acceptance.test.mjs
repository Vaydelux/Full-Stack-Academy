import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes,generateKeyPairSync,sign,createHmac} from 'node:crypto';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {fixture,httpFixture,op,editor,reader,admin,other,fault} from '../../p7-runtime/topic-security-fixture.mjs';
import {openWorkspace} from '../../p7-runtime/workspace.mjs';
import {dbFixture,httpFixture as localHttp,body} from '../../p6-runtime/topic-local-fixture.mjs';
import {streamFixture,frames} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("15.02.02 Attribute policy",{timeout:20000},async t=>{
const actor={active:true,tenant:'alpha',role:'editor'},resource={tenant:'alpha'},input={actor,tenant:'alpha',resource,action:'write'};assert.equal(solve(input),true);assert.equal(solve({...input,actor:{...actor,active:false}}),false);assert.equal(solve({...input,resource:{tenant:'beta'}}),false);assert.equal(solve({...input,action:'delete'}),false);
});
