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
test("18.04.08 Signed durable webhook receipt", {timeout:15000},async t=>{
const {db}=dbFixture(t);db.exec('CREATE TABLE inbox(id TEXT PRIMARY KEY)');const m=new WebhookInbox(),a=signed(webhook),f=await httpFixture(t,(req,res)=>solve(db,m,webhook,req,res)),opts={method:'POST',body:a.body,headers:{'x-fixture-signature':a.signature}};assert.equal((await f.request('/',opts)).status,200);assert.equal((await f.request('/',opts)).status,200);assert.equal((await f.request('/',{...opts,body:'changed'})).status,401);assert.equal(db.prepare('SELECT count(*) n FROM inbox').get().n,1);
});
