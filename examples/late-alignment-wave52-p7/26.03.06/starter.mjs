import {DatabaseSync} from 'node:sqlite';import {createHash,randomUUID,generateKeyPairSync,sign,verify} from 'node:crypto';import {readFile,writeFile,realpath,symlink,rm} from 'node:fs/promises';import {join,dirname} from 'node:path';
export function review(rows,allowed){return rows.filter(x=>x.service==='db'&&!allowed.includes(x.region)).map(x=>x.service)}
