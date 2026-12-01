import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function save(db,id,body){db.prepare('INSERT INTO notes VALUES(?,?) ON CONFLICT(id) DO UPDATE SET body=excluded.body').run(id,body)}
