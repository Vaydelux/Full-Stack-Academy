import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';
test("26.02.03 Idempotent entitlement grant and conflict",{timeout:20000},async()=>{const db=new DatabaseSync(':memory:');try{db.exec('CREATE TABLE grants(id TEXT,amount INT)');const e={id:'event',amount:10};assert.equal(solve(db,e),'applied');assert.equal(solve(db,e),'duplicate');assert.equal(solve(db,{...e,amount:99}),'conflict');assert.equal(db.prepare('SELECT sum(amount) n FROM grants').get().n,10);}finally{db.close();}});
