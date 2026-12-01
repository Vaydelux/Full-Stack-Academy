import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function replay(db,events){const q=db.prepare('INSERT OR IGNORE INTO events VALUES(?,?)');for(const e of events)q.run(e.id,e.body);return db.prepare('SELECT id,body FROM events ORDER BY id').all().map(x=>({...x}))}
