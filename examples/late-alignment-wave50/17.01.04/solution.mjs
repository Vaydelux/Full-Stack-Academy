import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function handler(req,res){const session=req.headers.authorization==='Bearer alpha-test'?'alpha':null;const tenant=new URL(req.url,'http://local').searchParams.get('tenant');if(!session||session!==tenant){res.writeHead(404);return res.end('not found')}res.end(JSON.stringify([{tenant,event:'updated'}]))}
