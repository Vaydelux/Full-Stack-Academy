import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function due(db,now){return db.prepare("SELECT id FROM jobs WHERE due<=? AND state='queued' ORDER BY due,id").all(now).map(x=>x.id)}
