import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';
test("23.02.03 Atomic reservation and order insertion",{timeout:20000},async()=>{const db=new DatabaseSync(':memory:');try{db.exec('CREATE TABLE stock(n INT); INSERT INTO stock VALUES(5); CREATE TABLE orders(id TEXT PRIMARY KEY)');assert.equal(solve(db,'one',2),true);assert.equal(solve(db,'one',1),false);assert.equal(db.prepare('SELECT n FROM stock').get().n,3);assert.equal(solve(db,'two',4),false);assert.equal(db.prepare('SELECT count(*) n FROM orders').get().n,1);}finally{db.close();}});
