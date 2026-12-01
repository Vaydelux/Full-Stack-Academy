import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';
test("17.02.02 Notification preferences and scoped read state",{timeout:20000},async t=>{
const db=new DatabaseSync(':memory:');try{db.exec("CREATE TABLE notices(id TEXT,recipient TEXT,unread INT); INSERT INTO notices VALUES('a','one',1),('b','two',1)");solve(db,'one','a');assert.deepEqual(db.prepare('SELECT unread FROM notices ORDER BY id').all().map(x=>x.unread),[0,1]);solve(db,'one','b');assert.equal(db.prepare("SELECT unread FROM notices WHERE id='b'").get().unread,1);}finally{db.close();}
});
