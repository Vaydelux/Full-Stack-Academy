/** 16.01.08 Shared hot read expiry — deliberately incomplete. Disposable infrastructure only. */
import assert from 'node:assert/strict';
import {redisCatalog,cacheKeys} from '../../cache.mjs';
import {consumeOnce} from '../../outbox.mjs';
import {CacheAsideCatalog} from '../../../p5-cache-jobs/cache.mjs';
export const solve=(r,run,ttlMs)=>redisCatalog(r,run,{ttlMs:60000});
