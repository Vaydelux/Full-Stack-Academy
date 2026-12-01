import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function enqueue(db,id,template){db.prepare('INSERT OR REPLACE INTO mail VALUES(?,?)').run(id,template);return 'accepted'}
