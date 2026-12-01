import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function create(db,tenant,user,event){return db.prepare("INSERT OR IGNORE INTO delivery VALUES(?,?,?,'queued')").run(tenant,user,event).changes}
