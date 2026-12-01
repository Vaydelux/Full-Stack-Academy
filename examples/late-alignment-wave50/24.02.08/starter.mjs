import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function edit(db,id,task,value){db.prepare('INSERT OR REPLACE INTO edits VALUES(?,?,?,0)').run(id,task,value)}export function pending(db){return db.prepare('SELECT id,value FROM edits ORDER BY id').all().map(x=>({...x}))}
