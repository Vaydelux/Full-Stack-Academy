import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function app(db,log){return(req,res)=>{const id=new URL(req.url,'http://local').searchParams.get('id');const row=db.prepare('SELECT * FROM tasks WHERE id=?').get(id);log({authorization:req.headers.authorization});res.writeHead(row?200:404);res.end(JSON.stringify(row??null))}}
