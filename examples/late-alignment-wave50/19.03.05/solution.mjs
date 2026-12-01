import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function migrate(db){db.exec("BEGIN;ALTER TABLE tasks ADD COLUMN state TEXT NOT NULL DEFAULT 'open';PRAGMA user_version=2;COMMIT")}
