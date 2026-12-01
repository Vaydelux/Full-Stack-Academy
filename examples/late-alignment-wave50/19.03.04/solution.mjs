import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function attempt(db,work){db.exec('BEGIN');try{work(db);db.exec('COMMIT');return true}catch{db.exec('ROLLBACK');return false}}
