import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function meter(db,tenant,id,units){db.prepare('INSERT OR IGNORE INTO usage VALUES(?,?,?)').run(tenant,id,units)}export function total(db,tenant){return db.prepare('SELECT coalesce(sum(units),0) n FROM usage WHERE tenant=?').get(tenant).n}
