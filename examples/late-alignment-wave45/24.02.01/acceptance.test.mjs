import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));
const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';import {mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';
const {list}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test('24.02.01 rollback, restart, commit and account partition',t=>{
 const dir=mkdtempSync(join(tmpdir(),'academy-offline-')),file=join(dir,'offline.db');t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const open=()=>new DatabaseSync(file);let db=open();const counts=()=>['entities','queue'].map(table=>db.prepare('SELECT count(*) n FROM '+table).get().n);
 try{db.exec('PRAGMA journal_mode=WAL; CREATE TABLE entities(account TEXT,id TEXT,value TEXT,PRIMARY KEY(account,id)); CREATE TABLE queue(account TEXT,id TEXT,value TEXT,PRIMARY KEY(account,id));');
 assert.throws(()=>solve(db,'alpha','lost','draft',()=>{throw Error('interrupt');}),/interrupt/);db.close();db=open();assert.deepEqual(counts(),[0,0]);
 solve(db,'alpha','saved','pending',()=>{});db.close();db=open();assert.deepEqual(counts(),[1,1]);assert.deepEqual(list(db,'alpha').map(x=>({...x})),[{id:'saved',value:'pending'}]);assert.deepEqual(list(db,'beta'),[]);
 }finally{db.close();}
});
