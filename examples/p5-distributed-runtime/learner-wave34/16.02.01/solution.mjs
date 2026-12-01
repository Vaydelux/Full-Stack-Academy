/** 16.02.01 Connection reuse — partial local reference. */
import assert from 'node:assert/strict';
import {redisCatalog,cacheKeys} from '../../cache.mjs';
import {consumeOnce} from '../../outbox.mjs';
import {CacheAsideCatalog} from '../../../p5-cache-jobs/cache.mjs';
export const solve=async(r,n)=>{const ids=[];for(let i=0;i<n;i++)ids.push(await r.client('ID'));return ids;};
