import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function metrics(){let misses=0;return {read(load){misses++;return Promise.resolve().then(load)},stats(){return {ratio:0,loads:misses}}}}
