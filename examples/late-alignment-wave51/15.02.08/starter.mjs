import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function app(db){return async(req,res)=>{const row=db.prepare('SELECT id,title FROM tasks WHERE id=?').get(req.url.slice(1));if(!row){res.writeHead(404);return res.end()}res.end(JSON.stringify(row))}}
