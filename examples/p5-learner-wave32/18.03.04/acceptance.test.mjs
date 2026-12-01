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
test("18.03.04 Tenant keyset pagination", {timeout:15000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE docs(id TEXT,tenant TEXT,created INTEGER); INSERT INTO docs VALUES('a','alpha',3),('b','alpha',2),('c','alpha',2),('x','beta',4)");const p=solve(db,'alpha',null,2);assert.deepEqual(p.map(x=>x.id),['a','b']);assert.deepEqual(solve(db,'alpha',p[1],2).map(x=>x.id),['c']);assert.throws(()=>solve(db,'alpha',null,100));
});
