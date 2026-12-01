import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function app(clock){const hits=new Map();return(req,res)=>{const k=req.headers['x-forwarded-for']??req.socket.remoteAddress;const n=(hits.get(k)??0)+1;hits.set(k,n);res.writeHead(n<=2?200:429);res.end()}}
