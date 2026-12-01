import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export async function snapshot(db,path){const empty=new DatabaseSync(path);empty.exec('CREATE TABLE tasks(id INTEGER PRIMARY KEY,title TEXT)');empty.close()}
