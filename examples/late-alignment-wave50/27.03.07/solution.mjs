import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function record(db,event){db.prepare('INSERT INTO audit(tenant,actor,action,target) VALUES(?,?,?,?)').run(event.tenant,event.actor,event.action,event.target)}export function read(db,tenant){return db.prepare('SELECT actor,action,target FROM audit WHERE tenant=? ORDER BY id').all(tenant).map(x=>({...x}))}
