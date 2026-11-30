/** 16.02.02 Eviction and TTL policy — partial local reference. */
import assert from 'node:assert/strict';
import {redisCatalog,cacheKeys} from '../../cache.mjs';
import {consumeOnce} from '../../outbox.mjs';
import {CacheAsideCatalog} from '../../../p5-cache-jobs/cache.mjs';
export const solve=async(r,k)=>{assert.equal((await r.config('GET','maxmemory-policy'))[1],'noeviction');await r.set(k,'one','PX',150);};
