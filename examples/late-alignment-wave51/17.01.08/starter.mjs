import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function feed(){return(req,res)=>{if(req.method==='POST')return res.end('ok');res.writeHead(200,{'content-type':'text/event-stream'});res.end(': ready\n\n')}}
