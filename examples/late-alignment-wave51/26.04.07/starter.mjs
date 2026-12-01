import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function load(db,tenant,rows){try{for(const x of rows)db.prepare('INSERT INTO records VALUES(?,?,?)').run(tenant,x.id,x.body);return true}catch{return false}}
