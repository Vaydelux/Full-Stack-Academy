import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {issueUploadToken} from '../../p5-integrations/labs.mjs';
test("18.01.03 Upload capability scope, expiry and repeated use",{timeout:20000},async t=>{
const secret='fixture-key',actor={tenantId:'a',userId:'u',now:1000},token=issueUploadToken(secret,{...actor,filename:'sample.pdf',ttlMs:100});assert.equal(solve(secret,token,actor),true);assert.equal(solve(secret,token,actor),true);for(const a of [{...actor,userId:'other'},{...actor,tenantId:'b'},{...actor,now:1100}])assert.equal(solve(secret,token,a),false);assert.equal(solve(secret,token+'x',actor),false);
});
