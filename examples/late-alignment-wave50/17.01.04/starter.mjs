import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function handler(req,res){const tenant=new URL(req.url,'http://local').searchParams.get('tenant');res.end(JSON.stringify([{tenant,event:'updated'}]))}
