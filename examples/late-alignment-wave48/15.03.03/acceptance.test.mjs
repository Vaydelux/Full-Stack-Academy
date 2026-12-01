import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';
test("15.03.03 Bound SQL values and allowlisted sort",{timeout:20000},async t=>{
const db=new DatabaseSync(':memory:');try{db.exec("CREATE TABLE profiles(tenant TEXT,name TEXT)");const add=db.prepare('INSERT INTO profiles VALUES(?,?)');add.run('a',"O'Neil");add.run('b',"O'Neil");assert.deepEqual(solve(db,'a',"O'Neil",'asc'),["O'Neil"]);assert.throws(()=>solve(db,'a',"O'Neil",'unexpected'),/sort denied/);assert.deepEqual(solve(db,'a','missing','desc'),[]);}finally{db.close();}
});
