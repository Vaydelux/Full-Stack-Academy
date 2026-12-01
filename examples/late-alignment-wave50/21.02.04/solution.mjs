import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function breaker(threshold,cooldown){let failures=0,until=0;return async (now,work)=>{if(failures>=threshold&&now<until)return 'open';try{const v=await work();failures=0;return v}catch{failures++;if(failures>=threshold)until=now+cooldown;return 'failed'}}}
