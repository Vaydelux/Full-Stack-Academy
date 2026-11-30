/** 16.01.07 Hit ratio — partial local reference. */
import assert from 'node:assert/strict';
import {redisCatalog,cacheKeys} from '../../cache.mjs';
import {consumeOnce} from '../../outbox.mjs';
import {CacheAsideCatalog} from '../../../p5-cache-jobs/cache.mjs';
export const solve=async(c,n,load)=>{let loads=0;for(let i=0;i<n;i++)await c.read('alpha','one',()=>{loads++;return load();});return {loads,ratio:(n-loads)/n};};
