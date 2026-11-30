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
test("15.02.01 Role matrix",{timeout:20000},async t=>{
assert.equal(solve('reader','read'),true);assert.equal(solve('reader','write'),false);assert.equal(solve('editor','admin'),false);assert.equal(solve('admin','admin'),true);assert.equal(solve('unknown','read'),false);const f=fixture(t);f.w.apply(editor,'alpha',op());assert.throws(()=>f.w.apply(reader,'alpha',op('two','denied',1)),fault(403));
});
