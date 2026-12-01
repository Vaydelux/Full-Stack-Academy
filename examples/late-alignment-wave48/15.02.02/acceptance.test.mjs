import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';
test("15.02.02 Locked and tenant-scoped document writes",{timeout:20000},async t=>{
const db=new DatabaseSync(':memory:');try{db.exec("CREATE TABLE docs(id TEXT,tenant TEXT,locked INT,text TEXT); INSERT INTO docs VALUES('a','one',0,'old'),('b','one',1,'locked'),('c','two',0,'foreign')");const a={active:true,role:'editor',tenant:'one'};assert.equal(solve(db,a,'a','new'),1);assert.equal(solve(db,a,'b','bad'),0);assert.equal(solve(db,a,'c','bad'),0);assert.equal(solve(db,{...a,active:false},'a','bad'),0);assert.deepEqual(db.prepare('SELECT text FROM docs ORDER BY id').all().map(x=>x.text),['new','locked','foreign']);}finally{db.close();}
});
