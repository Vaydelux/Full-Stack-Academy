import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function apply(db,id,rev,deleted){db.prepare('INSERT OR REPLACE INTO items VALUES(?,?,?)').run(id,rev,deleted)}
