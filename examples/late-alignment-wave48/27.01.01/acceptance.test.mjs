import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';
test("27.01.01 Workspace acceptance across membership and task states",{timeout:20000},async t=>{
const db=new DatabaseSync(':memory:');try{db.exec("CREATE TABLE tasks(id TEXT,tenant TEXT,title TEXT); INSERT INTO tasks VALUES('one','a','old'),('two','b','foreign')");const a={active:true,tenant:'a'};assert.equal(solve(db,a,'one','edited'),200);assert.equal(solve(db,a,'two','bad'),404);assert.equal(solve(db,a,'missing','bad'),404);assert.equal(solve(db,{...a,active:false},'one','bad'),403);assert.equal(solve(db,null,'one','bad'),401);assert.deepEqual(db.prepare('SELECT title FROM tasks ORDER BY id').all().map(x=>x.title),['edited','foreign']);}finally{db.close();}
});
