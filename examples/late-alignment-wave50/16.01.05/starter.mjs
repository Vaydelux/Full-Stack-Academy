import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function cache(){let hit;return {async read(load){if(hit===undefined)hit=await load();return hit},write(v){hit=v}}}
