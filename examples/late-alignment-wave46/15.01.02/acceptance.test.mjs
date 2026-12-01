import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';
test("15.01.02 Scoped invoice queries",{timeout:20000},async t=>{
const db=new DatabaseSync(':memory:');try{db.exec("CREATE TABLE invoices(id TEXT,tenant TEXT,amount INTEGER); CREATE TABLE members(actor TEXT,tenant TEXT,active INTEGER); INSERT INTO invoices VALUES('i1','alpha',10),('i2','beta',900); INSERT INTO members VALUES('alice','alpha',1),('bob','beta',1),('revoked','alpha',0);");assert.deepEqual(solve(db,null,'i1'),{status:401});assert.deepEqual(solve(db,'alice','i1'),{status:200,body:{id:'i1',amount:10}});assert.deepEqual(solve(db,'alice','i2'),{status:404});assert.deepEqual(solve(db,'alice','missing'),{status:404});assert.deepEqual(solve(db,'revoked','i1'),{status:404});assert.equal(db.prepare('SELECT count(*) n FROM invoices').get().n,2);}finally{db.close();}
});
