/** 16.04.08 Transactional webhook replay — partial local reference. */
import assert from 'node:assert/strict';
import {redisCatalog,cacheKeys} from '../../cache.mjs';
import {consumeOnce} from '../../outbox.mjs';
import {CacheAsideCatalog} from '../../../p5-cache-jobs/cache.mjs';
export const solve=(p,s,j)=>consumeOnce(p,s,j.data,{failBeforeCommit:j.attemptsMade===0});
