import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function apply(db,id){db.prepare('INSERT OR IGNORE INTO processed VALUES(?)').run(id);db.exec('UPDATE counter SET n=n+1')}
