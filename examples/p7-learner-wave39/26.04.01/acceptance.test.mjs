import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac,randomBytes,createDecipheriv} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture as localHttp} from '../../p6-runtime/topic-local-fixture.mjs';
import {fixture,httpFixture as secureHttp,op,editor,admin,reader,other,fault} from '../../p7-runtime/topic-security-fixture.mjs';
import {mediaAllowed,retentionDecision} from '../../p7-platforms/labs.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("26.04.01 Read-only audit projection",{timeout:25000},async t=>{
const f=fixture(t);f.w.apply(editor,'alpha',op());const p=join(f.dir,'export.db');await f.w.backupTo(p);const db=new DatabaseSync(p,{readOnly:true});try{const x=solve(db);assert.equal(x.length,f.w.verifyAudit().count);assert.deepEqual(x,x.slice().sort((a,b)=>a-b));}finally{db.close();}
});
