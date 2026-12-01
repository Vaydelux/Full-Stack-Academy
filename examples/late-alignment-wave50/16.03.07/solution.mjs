import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function inspect(db,max){return db.prepare("SELECT id,attempts,error_code FROM jobs WHERE attempts>=? AND state='failed' ORDER BY id").all(max).map(x=>({...x}))}
