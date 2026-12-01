/** 16.04.01 Atomic outbox intent — deliberately incomplete. Disposable infrastructure only. */
import assert from 'node:assert/strict';
import {redisCatalog,cacheKeys} from '../../cache.mjs';
import {consumeOnce} from '../../outbox.mjs';
import {CacheAsideCatalog} from '../../../p5-cache-jobs/cache.mjs';
export const solve=async(pool,s,commit)=>pool.query('UPDATE '+s+'.wallets SET balance=balance-1 WHERE id=1');
