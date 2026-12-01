import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {WebhookInbox,signWebhook} from '../../p5-integrations/labs.mjs';
test("18.04.02 Signed synthetic webhook bytes and replay",{timeout:20000},async t=>{
const inbox=new WebhookInbox(),secret='fixture-key',body=Buffer.from('{"order":1}'),timestamp=1000000,provider='fixture',eventId='one',e={secret,body,timestamp,provider,eventId,tenantId:'a',now:timestamp,signature:signWebhook(secret,body,timestamp,provider,eventId)};assert.equal(solve(inbox,e).status,'accepted');assert.throws(()=>solve(inbox,{...e,body:Buffer.from('changed')}),/invalid-signature/);assert.throws(()=>solve(inbox,{...e,now:timestamp+300001}),/stale/);assert.equal(solve(inbox,e).status,'duplicate');
});
