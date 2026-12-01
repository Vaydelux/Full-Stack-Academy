import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function due(db,now){return db.prepare("SELECT id FROM jobs WHERE state='queued' ORDER BY due,id").all().map(x=>x.id)}
