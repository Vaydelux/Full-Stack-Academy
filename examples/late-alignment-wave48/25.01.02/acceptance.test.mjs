import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';
test("25.01.02 Order grain and refreshed reporting snapshot",{timeout:20000},async t=>{
const db=new DatabaseSync(':memory:');try{db.exec("CREATE TABLE lines(order_id INT,amount INT); INSERT INTO lines VALUES(1,10),(1,20),(2,5); CREATE TABLE snapshot(n INT)");assert.equal(solve(db),2);db.prepare('INSERT INTO snapshot VALUES(?)').run(solve(db));db.exec('INSERT INTO lines VALUES(3,1)');assert.equal(solve(db),3);assert.equal(db.prepare('SELECT n FROM snapshot').get().n,2);db.prepare('UPDATE snapshot SET n=?').run(solve(db));assert.equal(db.prepare('SELECT n FROM snapshot').get().n,3);}finally{db.close();}
});
