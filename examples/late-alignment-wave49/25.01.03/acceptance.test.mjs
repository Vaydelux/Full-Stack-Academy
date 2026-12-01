import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';
test("25.01.03 Event identity and changed-content conflict",{timeout:20000},async()=>{const db=new DatabaseSync(':memory:');try{db.exec('CREATE TABLE events(id TEXT,kind TEXT)');const a={id:'a',kind:'view'};assert.equal(solve(db,a),'accepted');assert.equal(solve(db,a),'duplicate');assert.equal(solve(db,{id:'b',kind:'purchase'}),'accepted');assert.equal(solve(db,{...a,kind:'purchase'}),'conflict');assert.equal(db.prepare('SELECT count(*) n FROM events').get().n,2);}finally{db.close();}});
