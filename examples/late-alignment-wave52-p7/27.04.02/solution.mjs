import {DatabaseSync} from 'node:sqlite';import {createHash,randomUUID,generateKeyPairSync,sign,verify} from 'node:crypto';import {readFile,writeFile,realpath,symlink,rm} from 'node:fs/promises';import {join,dirname} from 'node:path';
export function gate(rows,sha){return ['types','test','build'].every(k=>rows.filter(r=>r.name===k&&r.sha===sha&&r.conclusion==='success').length===1)}
