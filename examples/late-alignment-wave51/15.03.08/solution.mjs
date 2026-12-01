import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function app(db,log){return(req,res)=>{const id=new URL(req.url,'http://local').searchParams.get('id');const tenant=req.headers.authorization==='Bearer a'?'a':null;const row=tenant&&db.prepare('SELECT id,title FROM tasks WHERE tenant=? AND id=?').get(tenant,id);log({status:row?200:404});res.writeHead(row?200:404);res.end(JSON.stringify(row??null))}}
