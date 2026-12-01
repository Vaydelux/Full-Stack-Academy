import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function apply(db,id,rev,deleted){db.prepare('INSERT INTO items VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET rev=excluded.rev,deleted=excluded.deleted WHERE excluded.rev>items.rev').run(id,rev,deleted)}
