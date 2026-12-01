import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {assetReadAllowed,recordScan} from '../../p5-integrations/labs.mjs';
test("18.01.01 Image screening and quarantine",{timeout:20000},async t=>{
const actor={tenantId:'alpha',userId:'owner'},input={filename:'sample.png',declaredType:'image/png',bytes:Buffer.from('89504e470d0a1a0a','hex'),maxBytes:16};const asset=solve(input,actor);assert.equal(asset.status,'quarantined');assert.equal(assetReadAllowed(asset,actor),false);assert.equal(assetReadAllowed(recordScan(asset,'clean'),actor),true);assert.equal(assetReadAllowed(recordScan(asset,'clean'),{...actor,tenantId:'beta'}),false);assert.throws(()=>solve({...input,declaredType:'image/jpeg'},actor),/mime-mismatch/);assert.throws(()=>solve({...input,bytes:Buffer.alloc(17)},actor),/invalid-size/);
});
