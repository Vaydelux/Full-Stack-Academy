import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function handler(optional){return async (req,res)=>{let data;try{data=await optional()}catch{data=null}res.end(JSON.stringify({core:'available',optional:data}))}}
