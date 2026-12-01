import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function bulkhead(limit){let active=0;return async work=>{if(active>=limit)return 'busy';active++;try{return await work()}finally{active--}}}
