/** 16.04.07 Durable dispatch marker — deliberately incomplete. Disposable infrastructure only. */
import assert from 'node:assert/strict';
import {redisCatalog,cacheKeys} from '../../cache.mjs';
import {consumeOnce} from '../../outbox.mjs';
import {CacheAsideCatalog} from '../../../p5-cache-jobs/cache.mjs';
export const solve=async(p,s,send)=>{await p.query('UPDATE '+s+'.outbox SET dispatched=true');await send();};
