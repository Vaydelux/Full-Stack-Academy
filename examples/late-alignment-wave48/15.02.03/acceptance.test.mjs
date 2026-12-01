import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';
test("15.02.03 Positive and negative scoped record projections",{timeout:20000},async t=>{
const db=new DatabaseSync(':memory:');try{db.exec("CREATE TABLE docs(id TEXT,tenant TEXT,title TEXT,private TEXT); INSERT INTO docs VALUES('a','one','allowed','hidden'),('b','two','foreign','secret')");const a={tenant:'one'};assert.deepEqual(solve(db,a,'a'),{id:'a',title:'allowed'});assert.equal(solve(db,a,'b'),null);assert.equal(solve(db,a,'missing'),null);}finally{db.close();}
});
