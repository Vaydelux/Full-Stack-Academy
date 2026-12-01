import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function feed(){let stream;return(req,res)=>{if(req.method==='POST'){stream?.write('id: 3\ndata: updated\n\n');res.end('ok');return}if(req.headers['last-event-id']==='0'){res.writeHead(409);return res.end('snapshot_required')}res.writeHead(200,{'content-type':'text/event-stream'});stream=res;res.write(': ready\n\n')}}
