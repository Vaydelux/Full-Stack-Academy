import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function hot(){let value,version=0;return {async fill(load){const v=version;const fetched=await load();if(v===version)value=fetched;return value},write(next){version++;value=next},read(){return value}}}
