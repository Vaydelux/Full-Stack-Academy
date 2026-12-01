import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function key(tenant,id){return [tenant,id].every(x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(x))?tenant+':'+id:null}
