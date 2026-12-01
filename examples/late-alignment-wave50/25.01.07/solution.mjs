import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function quality(db){return {missing:db.prepare('SELECT count(*) n FROM events WHERE tenant IS NULL OR event_id IS NULL').get().n,duplicates:db.prepare('SELECT count(*) n FROM (SELECT tenant,event_id FROM events GROUP BY tenant,event_id HAVING count(*)>1)').get().n}}
