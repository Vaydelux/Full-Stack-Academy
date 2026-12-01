import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';
test("17.02.01 Recipient-scoped unread notification",{timeout:20000},async t=>{
const db=new DatabaseSync(':memory:');try{db.exec("CREATE TABLE notifications(tenant TEXT,recipient TEXT,event TEXT,unread INTEGER DEFAULT 1, UNIQUE(tenant,recipient,event)); INSERT INTO notifications(tenant,recipient,event) VALUES('a','one','export'),('a','two','other'),('b','one','foreign'); INSERT OR IGNORE INTO notifications(tenant,recipient,event) VALUES('a','one','export')");assert.deepEqual(solve(db,'a','one').map(x=>({...x})),[{event:'export',unread:1}]);assert.deepEqual(solve(db,'a','missing'),[]);assert.deepEqual(solve(db,'b','one').map(x=>({...x})),[{event:'foreign',unread:1}]);}finally{db.close();}
});
