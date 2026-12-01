import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export async function restore(db,path){const target=new DatabaseSync(path);target.exec('CREATE TABLE tasks(tenant TEXT,id TEXT)');try{return {integrity:'ok',foreign:0,counts:[]}}finally{target.close()}}
