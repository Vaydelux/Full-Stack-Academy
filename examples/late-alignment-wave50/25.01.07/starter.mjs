import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function quality(db){return {missing:db.prepare('SELECT count(*) n FROM events WHERE event_id IS NULL').get().n,duplicates:0}}
