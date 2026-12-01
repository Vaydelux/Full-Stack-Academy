import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function app(req,res){res.setHeader('Content-Security-Policy',"default-src 'none'; frame-ancestors 'none'");res.setHeader('X-Content-Type-Options','nosniff');res.writeHead(req.url==='/'?200:404);res.end('fixture')}
