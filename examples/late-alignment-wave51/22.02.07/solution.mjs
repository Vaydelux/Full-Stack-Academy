import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function batch(db,tenant,ids){return ids.map(id=>db.prepare('SELECT id,title FROM tasks WHERE tenant=? AND id=?').get(tenant,id)??null).map(x=>x&&({...x}))}
