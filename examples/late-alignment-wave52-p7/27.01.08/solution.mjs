import {DatabaseSync} from 'node:sqlite';import {createHash,randomUUID,generateKeyPairSync,sign,verify} from 'node:crypto';import {readFile,writeFile,realpath,symlink,rm} from 'node:fs/promises';import {join,dirname} from 'node:path';
export function gate(rows,sha){return ['build','accessibility','auth','seo'].every(k=>rows.some(r=>r.kind===k&&r.sha===sha&&r.reviewed&&r.receipt))}
