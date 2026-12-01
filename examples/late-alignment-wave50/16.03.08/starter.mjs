import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export async function dispatch(db,id,send){db.prepare("UPDATE jobs SET state='sent',attempts=attempts+1 WHERE id=?").run(id);await send(id)}
