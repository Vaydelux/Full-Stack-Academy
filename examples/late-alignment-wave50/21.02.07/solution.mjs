import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function handler(optional){return async (req,res)=>{if(req.headers.authorization!=='Bearer local'){res.writeHead(401);return res.end('denied')}let data;try{data=await optional()}catch{data=null}res.setHeader('content-type','application/json');res.end(JSON.stringify({core:'available',optional:data}))}}
