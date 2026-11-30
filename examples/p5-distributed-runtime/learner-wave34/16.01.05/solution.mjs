/** 16.01.05 Single-flight — partial local reference. */
import assert from 'node:assert/strict';
import {redisCatalog,cacheKeys} from '../../cache.mjs';
import {consumeOnce} from '../../outbox.mjs';
import {CacheAsideCatalog} from '../../../p5-cache-jobs/cache.mjs';
export const solve=(load,n)=>{const c=new CacheAsideCatalog({store:{read:load,write:async()=>{}}});return Promise.all(Array.from({length:n},()=>c.read('alpha','one')));};
