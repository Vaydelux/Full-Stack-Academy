import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';
test("24.02.03 Offline concurrent edits and recovery payload",{timeout:20000},async t=>{
const db=new DatabaseSync(':memory:');try{db.exec("CREATE TABLE note(text TEXT,rev INT); INSERT INTO note VALUES('base',0)");assert.deepEqual(solve(db,0,'first'),{status:200});assert.deepEqual(solve(db,0,'second'),{status:409,current:{text:'first',rev:1},draft:'second'});assert.equal(db.prepare('SELECT text FROM note').get().text,'first');}finally{db.close();}
});
