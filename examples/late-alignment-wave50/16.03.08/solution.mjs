import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export async function dispatch(db,id,send){const j=db.prepare('SELECT state FROM jobs WHERE id=?').get(id);if(!j||j.state==='sent')return;db.prepare('UPDATE jobs SET attempts=attempts+1 WHERE id=?').run(id);const result=await send(id);if(result==='accepted')db.prepare("UPDATE jobs SET state='sent' WHERE id=?").run(id)}
