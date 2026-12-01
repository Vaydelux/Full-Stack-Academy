import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function receive(db,body,stamp,signature,now,key){const expected=createHmac('sha256',key).update(stamp+'.').update(body).digest();if(!/^[a-f0-9]{64}$/.test(signature)||!timingSafeEqual(expected,Buffer.from(signature,'hex'))||Math.abs(now-stamp)>300)return 'rejected';const event=JSON.parse(body);return db.prepare('INSERT OR IGNORE INTO inbox VALUES(?)').run(event.id).changes?'accepted':'duplicate'}
