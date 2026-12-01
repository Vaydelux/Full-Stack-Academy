import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function encode(body,accept){const gzip=accept.split(',').some(v=>/^gzip(?:;q=(?:1(?:\.0+)?|0\.[0-9]*[1-9][0-9]*))?$/.test(v.trim()));return {encoding:gzip?'gzip':'identity',body:gzip?gzipSync(body):Buffer.from(body)}}
