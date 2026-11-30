import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {readFileSync,writeFileSync} from 'node:fs';
import {dbFixture,httpFixture,body} from '../../p6-runtime/topic-local-fixture.mjs';
import {MailOutbox,WebhookInbox,signWebhook} from '../../p5-integrations/labs.mjs';
const pdf=Buffer.from('%PDF-1.4\nsynthetic'),actor={tenantId:'alpha',userId:'one'},mail={...actor,key:'welcome',template:'welcome',payload:{name:'Synthetic'}},webhook={provider:'fixture',tenantId:'alpha',eventId:'one',body:Buffer.from('{"kind":"changed"}'),timestamp:100,now:100,secret:'synthetic-fixture-secret'};
const signed=a=>({...a,signature:signWebhook(a.secret,a.body,a.timestamp,a.provider,a.eventId)});
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("18.02.08 Email delivery state", {timeout:15000},async t=>{
let calls=0;const f=await httpFixture(t,async(req,res)=>{await body(req);calls++;res.writeHead(202).end();});const m=new MailOutbox(()=>100),j=m.enqueue(mail);assert.equal((await solve(m,j.id,f.request)).status,'sent');assert.equal(calls,1);assert.equal(await solve(m,j.id,f.request),null);assert.equal(m.get(j.id,{...actor,tenantId:'beta'}),null);
});
