import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';
test("26.03.01 Inventory detects undocumented fields and copies",{timeout:20000},async t=>{
const db=new DatabaseSync(':memory:');try{db.exec('CREATE TABLE accounts(id TEXT,contact TEXT,unused TEXT)');const config={copies:['backup.accounts','logs.diagnostics']},inventory=[{id:'accounts.id',purpose:'identity',owner:'team'},{id:'accounts.contact',purpose:'contact',owner:'team'},{id:'accounts.unused',purpose:'',owner:'team'},{id:'logs.diagnostics',purpose:'operations',owner:'ops'}];assert.deepEqual(solve(db,config,inventory),['accounts.unused','backup.accounts']);inventory[2].purpose='documented fixture';inventory.push({id:'backup.accounts',purpose:'recovery',owner:'ops'});assert.deepEqual(solve(db,config,inventory),[]);}finally{db.close();}
});
