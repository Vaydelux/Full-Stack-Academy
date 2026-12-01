import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';
test("17.03.02 Concurrent version conflict preserves committed text",{timeout:20000},async t=>{
const db=new DatabaseSync(':memory:');try{db.exec("CREATE TABLE doc(text TEXT,version INT); INSERT INTO doc VALUES('old',0)");assert.deepEqual(solve(db,0,'first'),{ok:true});assert.deepEqual(solve(db,0,'second'),{ok:false,draft:'second',current:{text:'first',version:1}});assert.equal(db.prepare('SELECT text FROM doc').get().text,'first');}finally{db.close();}
});
