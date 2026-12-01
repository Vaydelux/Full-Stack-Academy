import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function load(db,tenant,rows){db.exec('BEGIN');try{for(const x of rows)db.prepare('INSERT INTO records VALUES(?,?,?)').run(tenant,x.id,x.body);db.exec('COMMIT');return true}catch{db.exec('ROLLBACK');return false}}
