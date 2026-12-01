import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));
const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';import {Worker} from 'node:worker_threads';import {mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';
test('19.01.01 oversized order and simultaneous database sessions',{timeout:20000},async t=>{
 const dir=mkdtempSync(join(tmpdir(),'academy-stock-')),file=join(dir,'stock.db');t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const db=new DatabaseSync(file);try{db.exec('PRAGMA journal_mode=WAL; CREATE TABLE stock(qty INTEGER); INSERT INTO stock VALUES(5)');assert.equal(solve(db,3),true);assert.equal(solve(db,6),false);assert.equal(db.prepare('SELECT qty FROM stock').get().qty,2);db.exec('UPDATE stock SET qty=5');}finally{db.close();}
 const gate=new SharedArrayBuffer(4),url=new URL(mode==='starter'?'./starter.mjs':'./solution.mjs',import.meta.url).href;
 const code="const {parentPort,workerData}=require('node:worker_threads');const {DatabaseSync}=require('node:sqlite');(async()=>{const {solve}=await import(workerData.url);const db=new DatabaseSync(workerData.file);try{db.exec('PRAGMA busy_timeout=5000');const gate=new Int32Array(workerData.gate);const result=solve(db,3,()=>{if(Atomics.add(gate,0,1)===0){if(Atomics.wait(gate,0,1,5000)==='timed-out')throw Error('barrier timeout');}else Atomics.notify(gate,0);});parentPort.postMessage(result);}finally{db.close();}})().catch(e=>{throw e;});";
 const workers=[0,1].map(()=>new Worker(code,{eval:true,workerData:{file,gate,url}}));t.after(()=>Promise.all(workers.map(w=>w.terminate())));
 const results=await Promise.all(workers.map(w=>new Promise((resolve,reject)=>{let result;w.once('message',v=>{result=v;});w.once('error',reject);w.once('exit',c=>{if(c!==0)reject(Error('worker exit '+c));else if(typeof result!=='boolean')reject(Error('missing result'));else resolve(result);});})));
 assert.deepEqual(results.sort(),[false,true]);const reopened=new DatabaseSync(file);try{reopened.exec('PRAGMA busy_timeout=5000');assert.equal(reopened.prepare('SELECT qty FROM stock').get().qty,2);}finally{reopened.close();}
});
