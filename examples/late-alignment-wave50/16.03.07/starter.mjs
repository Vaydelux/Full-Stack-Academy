import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function inspect(db,max){return db.prepare("SELECT * FROM jobs WHERE state='failed'").all().map(x=>({...x}))}
