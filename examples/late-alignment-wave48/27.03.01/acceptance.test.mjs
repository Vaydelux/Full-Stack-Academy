import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';
test("27.03.01 Stable task cursor tied to filter and tenant",{timeout:20000},async t=>{
const db=new DatabaseSync(':memory:');try{db.exec("CREATE TABLE tasks(id TEXT,tenant TEXT,state TEXT,stamp INT); INSERT INTO tasks VALUES('a','one','open',1),('b','one','open',1),('c','one','open',1),('x','two','open',1)");const a={tenant:'one'},p=solve(db,a,'open',null);assert.deepEqual(p.rows,['a','b']);assert.deepEqual(solve(db,a,'open',p.next).rows,['c']);assert.deepEqual(solve(db,a,'closed',p.next),{status:400});assert.deepEqual(solve(db,{tenant:'two'},'open',p.next),{status:400});}finally{db.close();}
});
