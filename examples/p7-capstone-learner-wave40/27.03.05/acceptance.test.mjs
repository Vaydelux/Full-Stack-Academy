import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.03.05 Authorized SSE response",{timeout:30000},async t=>{const f=await httpFixture(t,solve);assert.equal((await f.request('/')).status,401);const r=await f.request('/',{headers:{authorization:'Bearer fixture'}});assert.match(r.headers.get('content-type'),/text\/event-stream/);assert.match(await r.text(),/id: 1/);});
