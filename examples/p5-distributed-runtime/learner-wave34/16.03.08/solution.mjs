/** 16.03.08 Consent-gated dispatch — partial local reference. */
import assert from 'node:assert/strict';
import {redisCatalog,cacheKeys} from '../../cache.mjs';
import {consumeOnce} from '../../outbox.mjs';
import {CacheAsideCatalog} from '../../../p5-cache-jobs/cache.mjs';
export const solve=(j,sent)=>{if(j.data.consent!==true)throw Error('consent required');sent.push(j.data.id);return true;};
