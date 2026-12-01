import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function handler(read){return (req,res)=>{res.setHeader('etag','"fixed"');if(req.headers['if-none-match']==='"fixed"'){res.writeHead(304);return res.end()}res.end(read())}}
