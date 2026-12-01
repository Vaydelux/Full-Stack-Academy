import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function consume(db,id,delta){db.prepare('INSERT OR IGNORE INTO inbox VALUES(?)').run(id);db.prepare('UPDATE balance SET n=n+?').run(delta)}
