import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export async function retry(signal,max,work){for(let i=0;i<max;i++){if(signal.aborted)return 'aborted';try{return await work(signal)}catch{if(signal.aborted)return 'aborted'}}return 'failed'}
