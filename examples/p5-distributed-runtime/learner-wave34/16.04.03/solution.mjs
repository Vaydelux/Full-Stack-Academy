/** 16.04.03 Queue status projection — partial local reference. */
import assert from 'node:assert/strict';
import {redisCatalog,cacheKeys} from '../../cache.mjs';
import {consumeOnce} from '../../outbox.mjs';
import {CacheAsideCatalog} from '../../../p5-cache-jobs/cache.mjs';
export const solve=async j=>{const s=await j.getState();return {waiting:'queued',active:'running',completed:'done',failed:'failed'}[s]??'unknown';};
