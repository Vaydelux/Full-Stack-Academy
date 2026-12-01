import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function receive(db,body,stamp,signature,now,key){const event=JSON.parse(body);db.prepare('INSERT OR IGNORE INTO inbox VALUES(?)').run(event.id);return 'accepted'}
