import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function erase(db,tenant,user){const data=db.prepare('SELECT body FROM records WHERE user=?').all(user).map(x=>x.body);db.prepare('DELETE FROM records WHERE user=?').run(user);return data}
