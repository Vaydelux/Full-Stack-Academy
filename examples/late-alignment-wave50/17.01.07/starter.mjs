import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function replay(db,events){for(const e of events)db.prepare('INSERT OR IGNORE INTO events VALUES(?,?)').run(e.id,e.body);return events}
