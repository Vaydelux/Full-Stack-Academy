import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function apply(db,id){db.exec('BEGIN');try{const n=db.prepare('INSERT OR IGNORE INTO processed VALUES(?)').run(id).changes;if(n)db.exec('UPDATE counter SET n=n+1');db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}}
