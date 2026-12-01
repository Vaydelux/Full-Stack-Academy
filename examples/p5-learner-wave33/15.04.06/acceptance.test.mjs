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
test("15.04.06 Restore with tenant checks",{timeout:20000},async t=>{
const f=fixture(t);f.w.apply(editor,'alpha',op());const copy=join(f.dir,'backup.db');await f.w.backupTo(copy);const w=openWorkspace(copy,{now:()=>100});try{assert.equal(solve(w,editor,'alpha','doc'),'own');assert.equal(solve(w,other,'alpha','doc'),null);assert.equal(w.integrity(),'ok');}finally{w.close();}
});
