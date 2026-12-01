import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function handler(read){return (req,res)=>{const body=read(),tag='"'+createHash('sha256').update(body).digest('hex')+'"';res.setHeader('etag',tag);res.setHeader('cache-control','private, no-cache');if(req.headers['if-none-match']===tag){res.writeHead(304);return res.end()}res.end(body)}}
