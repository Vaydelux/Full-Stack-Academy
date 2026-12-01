import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function metrics(){let hits=0,misses=0,loads=0,pending;return {read(load){if(pending){hits++;return pending}misses++;loads++;pending=Promise.resolve().then(load);return pending},stats(){return {ratio:hits+misses?hits/(hits+misses):null,loads}}}}
