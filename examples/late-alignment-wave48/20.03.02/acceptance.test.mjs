import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';
test("20.03.02 Expand-backfill-contract compatibility",{timeout:20000},async t=>{
const db=new DatabaseSync(':memory:');try{db.exec("CREATE TABLE accounts(name TEXT); INSERT INTO accounts VALUES('old'); ALTER TABLE accounts ADD COLUMN display TEXT");assert.equal(db.prepare('SELECT name FROM accounts').get().name,'old');assert.equal(solve(db,0),false);db.exec('UPDATE accounts SET display=name');assert.equal(solve(db,1),false);db.exec("INSERT INTO accounts(name) VALUES('old-writer')");assert.equal(solve(db,0),false);db.exec('UPDATE accounts SET display=name WHERE display IS NULL');assert.equal(solve(db,0),true);assert.equal(db.prepare('SELECT count(*) n FROM accounts WHERE display=name').get().n,2);}finally{db.close();}
});
