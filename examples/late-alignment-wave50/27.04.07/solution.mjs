import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export async function restore(db,path){await backup(db,path);const target=new DatabaseSync(path);try{return {integrity:target.prepare('PRAGMA integrity_check').get().integrity_check,foreign:target.prepare('PRAGMA foreign_key_check').all().length,counts:target.prepare('SELECT tenant,count(*) n FROM tasks GROUP BY tenant ORDER BY tenant').all().map(x=>({...x}))}}finally{target.close()}}
