import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';
test("16.03.01 Order commit independent of receipt delivery",{timeout:20000},async t=>{
const db=new DatabaseSync(':memory:');try{db.exec('CREATE TABLE orders(id TEXT PRIMARY KEY,state TEXT); CREATE TABLE receipts(id TEXT PRIMARY KEY,state TEXT)');assert.deepEqual(solve(db,'o1',()=>{throw Error('provider');}),{state:'paid',receipt:'pending'});assert.equal(db.prepare("SELECT state FROM orders WHERE id='o1'").get().state,'paid');assert.equal(db.prepare("SELECT state FROM receipts WHERE id='o1'").get().state,'pending');assert.deepEqual(solve(db,'o2',()=>{}),{state:'paid',receipt:'sent'});}finally{db.close();}
});
