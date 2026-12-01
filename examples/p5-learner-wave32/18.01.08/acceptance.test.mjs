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
test("18.01.08 File plus metadata pipeline", {timeout:15000},async t=>{
const {db,dir}=dbFixture(t);db.exec('CREATE TABLE asset(id TEXT PRIMARY KEY,status TEXT)');const args={db,path:join(dir,'asset.pdf'),input:{filename:'demo.pdf',declaredType:'application/pdf',bytes:pdf},actor};assert.equal(solve({...args,outcome:'failed'}),null);assert.equal(db.prepare('SELECT status FROM asset').get().status,'blocked');db.exec('DELETE FROM asset');assert.deepEqual(solve({...args,outcome:'clean'}),pdf);db.exec('DELETE FROM asset');assert.throws(()=>solve({...args,input:{...args.input,bytes:Buffer.from('bad')},outcome:'clean'}));assert.equal(db.prepare('SELECT count(*) n FROM asset').get().n,0);
});
