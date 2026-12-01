import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function seal(keys,version,body){return {version,body:Buffer.from(body)}}export function open(keys,row){return row.body.toString()}
