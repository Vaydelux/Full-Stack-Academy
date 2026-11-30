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
test("18.03.07 Aggregated query telemetry", {timeout:15000},async t=>{
const {db}=dbFixture(t);db.exec('CREATE TABLE analytics(day TEXT,tenant TEXT,query_hash TEXT,count INTEGER,PRIMARY KEY(day,tenant,query_hash))');for(let i=0;i<2;i++)solve(db,'alpha','2026-11-30','synthetic query');solve(db,'beta','2026-11-30','synthetic query');const rows=db.prepare('SELECT * FROM analytics ORDER BY tenant').all();assert.deepEqual(rows.map(x=>x.count),[2,1]);assert.ok(rows.every(x=>/^[a-f0-9]{64}$/.test(x.query_hash)));
});
