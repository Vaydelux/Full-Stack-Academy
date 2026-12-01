import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function app(req,res){if(req.headers.authorization!=='Bearer fixture'){res.writeHead(401);return res.end()}res.end(JSON.stringify({id:'a',title:'task'}))}
