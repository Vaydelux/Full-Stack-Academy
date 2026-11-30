/** 16.02.06 Atomic window counter — partial local reference. */
import assert from 'node:assert/strict';
import {redisCatalog,cacheKeys} from '../../cache.mjs';
import {consumeOnce} from '../../outbox.mjs';
import {CacheAsideCatalog} from '../../../p5-cache-jobs/cache.mjs';
export const solve=(r,k)=>r.eval("local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('PEXPIRE',KEYS[1],2000) end; return n",1,k);
