import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function consume(db,id,delta){db.exec('BEGIN');try{if(db.prepare('INSERT OR IGNORE INTO inbox VALUES(?)').run(id).changes)db.prepare('UPDATE balance SET n=n+?').run(delta);db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}}
