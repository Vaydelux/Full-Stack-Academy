import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';
import Redis from 'ioredis';
import {Queue,Worker} from 'bullmq';
import {openRedis} from '../redis-live.mjs';
import {redisOptions} from '../guards.mjs';
import {redisCatalog,cacheKeys} from '../cache.mjs';
export async function redisFixture(t){const a=await openRedis(),b=await openRedis(),run=randomUUID(),keys=new Set(['alpha','beta'].flatMap(tenant=>cacheKeys(run,tenant,'one')));t.after(async()=>{try{if(keys.size)await a.del(...keys);}finally{a.disconnect();b.disconnect();}});return {a,b,run,ca:redisCatalog(a,run,{ttlMs:1000}),cb:redisCatalog(b,run,{ttlMs:1000}),key(n){const k='academy:'+run+':'+n;keys.add(k);return k;}};}
export async function expired(r,k){const end=Date.now()+3000;while(await r.exists(k)){assert.ok(Date.now()<end,'TTL did not expire');await delay(20);}}
export async function aclFixture(t,r,rules){const user='academy-'+randomUUID(),password=randomUUID();await r.acl('SETUSER',user,'on','>'+password,...rules);const client=new Redis({...redisOptions(),username:user,password,lazyConnect:true,commandTimeout:3000});client.on('error',()=>{});try{await client.connect();}catch(e){client.disconnect();await r.acl('DELUSER',user);throw e;}t.after(async()=>{client.disconnect();const admin=await openRedis();try{await admin.acl('DELUSER',user);}finally{admin.disconnect();}});return client;}
export async function queueFixture(t){const probe=await openRedis();probe.disconnect();const name='academy-learner-'+randomUUID(),q=new Queue(name,{connection:redisOptions()}),workers=[];q.on('error',()=>{});await q.waitUntilReady();let closed=false;async function close(){if(closed)return;closed=true;try{for(const w of workers)await w.close(true);}finally{try{await q.obliterate({force:true});}finally{await q.close();}}}t.after(close);return {q,close,start(fn,concurrency=1){const w=new Worker(name,fn,{connection:{...redisOptions(),maxRetriesPerRequest:null,enableOfflineQueue:true},concurrency});w.on('error',()=>{});workers.push(w);return w;}};}
export async function state(q,id,wanted){const end=Date.now()+12000;while(Date.now()<end){const j=await q.getJob(id);if(j&&await j.getState()===wanted)return j;await delay(40);}assert.fail('Job did not reach '+wanted);}
export async function terminal(q,id){const end=Date.now()+12000;while(Date.now()<end){const j=await q.getJob(id);if(j&&['completed','failed'].includes(await j.getState()))return j;await delay(40);}assert.fail('Job did not reach terminal state');}
