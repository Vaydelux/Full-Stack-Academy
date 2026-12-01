import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function claim(db,id,now,draining){if(draining)return false;return Boolean(db.prepare("UPDATE jobs SET owner=?,until=? WHERE id='job' AND until<=?").run(id,now+10,now).changes)}
