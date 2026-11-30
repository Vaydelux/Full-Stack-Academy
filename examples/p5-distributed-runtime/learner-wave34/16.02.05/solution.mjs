/** 16.02.05 Topology classification — partial local reference. */
import assert from 'node:assert/strict';
import {redisCatalog,cacheKeys} from '../../cache.mjs';
import {consumeOnce} from '../../outbox.mjs';
import {CacheAsideCatalog} from '../../../p5-cache-jobs/cache.mjs';
export const solve=async r=>/^cluster_enabled:1\r?$/m.test(await r.info('cluster'))?'cluster':'standalone';
