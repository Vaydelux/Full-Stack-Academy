import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';
test("15.01.04 Persistence DTO privilege isolation",{timeout:20000},async t=>{
const db=new DatabaseSync(':memory:');try{db.exec("CREATE TABLE profiles(actor TEXT PRIMARY KEY,name TEXT,locale TEXT,role TEXT); INSERT INTO profiles VALUES('alice','Old','en','reader'),('bob','Other','en','admin');");solve(db,'alice',{name:'New',locale:'fil'});assert.deepEqual({...db.prepare("SELECT name,locale,role FROM profiles WHERE actor='alice'").get()},{name:'New',locale:'fil',role:'reader'});const before={...db.prepare("SELECT * FROM profiles WHERE actor='alice'").get()};solve(db,'alice',{name:'Attack',locale:'en',role:'admin'});assert.deepEqual({...db.prepare("SELECT * FROM profiles WHERE actor='alice'").get()},before);assert.equal(db.prepare("SELECT name FROM profiles WHERE actor='bob'").get().name,'Other');}finally{db.close();}
});
