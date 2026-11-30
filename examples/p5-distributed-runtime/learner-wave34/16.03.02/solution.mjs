/** 16.03.02 Payload validation — partial local reference. */
import assert from 'node:assert/strict';
import {redisCatalog,cacheKeys} from '../../cache.mjs';
import {consumeOnce} from '../../outbox.mjs';
import {CacheAsideCatalog} from '../../../p5-cache-jobs/cache.mjs';
export const solve=j=>{if(j.name!=='synthetic'||typeof j.data.id!=='string'||Object.keys(j.data).length!==1)throw Error('invalid payload');return j.data.id;};
