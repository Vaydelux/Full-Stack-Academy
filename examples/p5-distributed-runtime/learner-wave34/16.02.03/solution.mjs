/** 16.02.03 Snapshot diagnostic — partial local reference. */
import assert from 'node:assert/strict';
import {redisCatalog,cacheKeys} from '../../cache.mjs';
import {consumeOnce} from '../../outbox.mjs';
import {CacheAsideCatalog} from '../../../p5-cache-jobs/cache.mjs';
export const solve=async r=>{await r.save();return /^rdb_last_bgsave_status:ok\r?$/m.test(await r.info('persistence'))&&Number(await r.lastsave())>0;};
