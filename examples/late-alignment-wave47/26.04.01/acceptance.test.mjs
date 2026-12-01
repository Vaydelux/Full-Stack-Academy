import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';
test("26.04.01 Tenant-scoped audit query and export revocation",{timeout:20000},async t=>{
const db=new DatabaseSync(':memory:');try{db.exec("CREATE TABLE audit(id INTEGER PRIMARY KEY,tenant TEXT,action TEXT,secret TEXT); INSERT INTO audit VALUES(1,'a','read','hidden'),(2,'b','read','foreign'),(3,'a','write','hidden'),(4,'a','read','hidden')");const actor={tenant:'a',active:true,export:true},input={tenant:'a',cursor:0,export:false};assert.deepEqual(solve(db,actor,input),{status:200,rows:[{id:1,action:'read'},{id:3,action:'write'}]});assert.deepEqual(solve(db,actor,{...input,cursor:3}).rows,[{id:4,action:'read'}]);for(const x of [{...input,tenant:'b'},{...input,cursor:-1}])assert.deepEqual(solve(db,actor,x),{status:403,rows:[]});actor.active=false;assert.deepEqual(solve(db,actor,{...input,export:true}),{status:403,rows:[]});}finally{db.close();}
});
