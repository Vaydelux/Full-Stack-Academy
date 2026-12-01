import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.05.04 API documentation contract",{timeout:30000},async t=>{const x={openapi:'3.1.0',paths:{'/tasks':{post:{requestBody:{required:true},responses:{'201':{description:'Created'},'400':{description:'Invalid'}}}}}};assert.equal(solve(x),true);delete x.paths['/tasks'].post.responses['400'];assert.equal(solve(x),false);});
