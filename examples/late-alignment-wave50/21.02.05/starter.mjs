import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export async function retry(signal,max,work){for(let i=0;i<max;i++){try{return await work(signal)}catch{}}return 'failed'}
