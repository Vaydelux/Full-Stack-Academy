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
test("18.03.08 Authenticated HTTP search", {timeout:15000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE VIRTUAL TABLE f USING fts5(id UNINDEXED,tenant UNINDEXED,title); INSERT INTO f VALUES('a','alpha','TaskFlow handbook'),('b','beta','TaskFlow secret')");const f=await httpFixture(t,(req,res)=>solve(db,req,res));assert.equal((await f.request('/?q=TaskFlow')).status,401);const a=await f.request('/?q=TaskFlow',{headers:{authorization:'Bearer alpha'}});assert.equal(a.status,200);assert.deepEqual((await a.json()).map(x=>x.id),['a']);const b=await f.request('/?q=TaskFlow',{headers:{authorization:'Bearer beta'}});assert.deepEqual((await b.json()).map(x=>x.id),['b']);
});
