/** 16.04.01 Atomic outbox intent — partial local reference. */
import assert from 'node:assert/strict';
import {redisCatalog,cacheKeys} from '../../cache.mjs';
import {consumeOnce} from '../../outbox.mjs';
import {CacheAsideCatalog} from '../../../p5-cache-jobs/cache.mjs';
export const solve=async(pool,s,commit)=>{const c=await pool.connect();try{await c.query('BEGIN');await c.query('UPDATE '+s+'.wallets SET balance=balance-1 WHERE id=1');await c.query('INSERT INTO '+s+'.outbox(tenant,event_id) VALUES($1,$2)',['alpha','one']);await c.query(commit?'COMMIT':'ROLLBACK');}finally{try{await c.query('ROLLBACK');}finally{c.release();}}};
