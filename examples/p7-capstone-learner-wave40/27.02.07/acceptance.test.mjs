import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.02.07 HTTP request validation",{timeout:30000},async t=>{const f=await httpFixture(t,solve),opts={method:'POST',headers:{authorization:'Bearer fixture'},body:JSON.stringify({title:'Task'})};assert.equal((await f.request('/',opts)).status,201);assert.equal((await f.request('/',{...opts,headers:{}})).status,401);assert.equal((await f.request('/',{...opts,body:'{}'})).status,400);});
