import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function enqueue(db,id,template){const previous=db.prepare('SELECT template FROM mail WHERE id=?').get(id);if(previous)return previous.template===template?'duplicate':'conflict';db.prepare('INSERT INTO mail VALUES(?,?)').run(id,template);return 'accepted'}
