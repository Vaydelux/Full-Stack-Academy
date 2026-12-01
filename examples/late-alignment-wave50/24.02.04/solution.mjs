import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function page(db,rev,id,limit){return db.prepare('SELECT id,rev FROM changes WHERE rev>? OR (rev=? AND id>?) ORDER BY rev,id LIMIT ?').all(rev,rev,id,limit).map(x=>({...x}))}
