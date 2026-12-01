import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.03.08 Atomic workspace write and audit",{timeout:30000},async t=>{const {db}=dbFixture(t);db.exec("CREATE TABLE task(id TEXT PRIMARY KEY,tenant TEXT); CREATE TABLE audit(action TEXT); INSERT INTO task VALUES('foreign','beta')");const f=await httpFixture(t,(q,s)=>solve(db,q,s));assert.equal((await f.request('/')).status,401);const h={authorization:'Bearer alpha'};assert.equal((await f.request('/',{method:'POST',headers:h})).status,201);assert.equal(db.prepare('SELECT count(*) n FROM audit').get().n,1);assert.deepEqual((await(await f.request('/',{headers:h})).json()).map(x=>x.id),['one']);});
