import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.03.02 Bounded PDF upload",{timeout:30000},async t=>{const f=await httpFixture(t,solve),opts={method:'POST',headers:{'content-type':'application/pdf'}};assert.equal((await f.request('/',{...opts,body:'%PDF-1.4'})).status,201);assert.equal((await f.request('/',{...opts,body:'bad'})).status,415);assert.equal((await f.request('/',{...opts,body:Buffer.alloc(100)})).status,413);});
