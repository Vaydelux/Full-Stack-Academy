import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {MailOutbox} from '../../p5-integrations/labs.mjs';
test("18.02.01 Suppressed promotions never invoke delivery",{timeout:20000},async t=>{
const m=new MailOutbox(()=>100);m.setMarketingConsent('alpha','one',true);const input={tenantId:'alpha',userId:'one',template:'fixture'},receipt=m.enqueue({...input,key:'receipt'}),promo=m.enqueue({...input,key:'promo',kind:'marketing'}),calls=[];m.setMarketingConsent('alpha','one',false);solve(m,[receipt.id,promo.id],id=>calls.push(id));assert.deepEqual(calls,[receipt.id]);assert.equal(m.get(receipt.id,input).status,'sent');assert.equal(m.get(promo.id,input).status,'suppressed');
});
