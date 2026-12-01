import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.01.06 Private workspace response",{timeout:30000},async t=>{const f=await httpFixture(t,solve);assert.equal((await f.request('/')).status,401);const x=await f.request('/',{headers:{cookie:'session=fixture'}});assert.equal(x.status,200);assert.match(x.headers.get('cache-control'),/no-store/);});
