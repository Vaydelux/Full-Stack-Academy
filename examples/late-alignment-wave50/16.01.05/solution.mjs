import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function cache(){let generation=0,pending,hit;return {read(load){if(hit!==undefined)return Promise.resolve(hit);if(pending)return pending;const g=generation;pending=Promise.resolve().then(load).then(v=>{if(g===generation)hit=v;return hit??v}).finally(()=>{if(g===generation)pending=undefined});return pending},write(v){generation++;hit=v;pending=undefined}}}
