import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function probes(ready){return (req,res)=>{const ok=req.url==='/live'||(req.url==='/ready'&&ready());res.writeHead(ok?200:503);res.end(ok?'ok':'unavailable')}}
