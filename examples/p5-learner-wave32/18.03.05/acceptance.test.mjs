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
test("18.03.05 Synchronized search index", {timeout:15000},async t=>{
const {db}=dbFixture(t);db.exec('CREATE TABLE docs(id INTEGER PRIMARY KEY,title TEXT); CREATE VIRTUAL TABLE f USING fts5(title)');solve(db);const n=q=>db.prepare('SELECT count(*) n FROM f WHERE f MATCH ?').get(q).n;db.exec("INSERT INTO docs VALUES(1,'alpha')");assert.equal(n('alpha'),1);db.exec("UPDATE docs SET title='beta' WHERE id=1");assert.equal(n('alpha'),0);assert.equal(n('beta'),1);db.exec('DELETE FROM docs');assert.equal(n('beta'),0);
});
