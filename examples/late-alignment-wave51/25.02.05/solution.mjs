import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function retrieve(db,tenant,q){return db.prepare('SELECT source,body FROM chunks WHERE chunks MATCH ? AND tenant=? ORDER BY rank LIMIT 2').all(q,tenant).map(x=>({...x}))}
