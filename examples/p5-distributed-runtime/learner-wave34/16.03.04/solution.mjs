/** 16.03.04 Retry backoff — partial local reference. */
import assert from 'node:assert/strict';
import {redisCatalog,cacheKeys} from '../../cache.mjs';
import {consumeOnce} from '../../outbox.mjs';
import {CacheAsideCatalog} from '../../../p5-cache-jobs/cache.mjs';
export const solve=q=>q.add('synthetic',{}, {attempts:2,backoff:{type:'fixed',delay:200}});
