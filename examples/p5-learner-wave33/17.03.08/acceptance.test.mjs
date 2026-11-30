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
test("17.03.08 Authenticated collaborative save",{timeout:20000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE note(id TEXT,body TEXT,version INTEGER); INSERT INTO note VALUES('n1','base',1)");const f=await localHttp(t,(req,res)=>solve(db,req,res)),headers={authorization:'Bearer editor','if-match':'1'};assert.equal((await f.request('/',{method:'PUT',headers,body:'new'})).status,204);assert.equal((await f.request('/',{method:'PUT',headers,body:'stale'})).status,409);assert.equal((await f.request('/',{method:'PUT',body:'unauthorized'})).status,401);assert.equal(db.prepare('SELECT body FROM note').get().body,'new');
});
