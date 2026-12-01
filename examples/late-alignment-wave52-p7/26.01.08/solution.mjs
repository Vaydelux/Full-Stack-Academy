import {DatabaseSync} from 'node:sqlite';import {createHash,randomUUID,generateKeyPairSync,sign,verify} from 'node:crypto';import {readFile,writeFile,realpath,symlink,rm} from 'node:fs/promises';import {join,dirname} from 'node:path';
export function ready(threats){return threats.length>0&&threats.every(t=>t.denialTest&&t.owner&&t.recovery&&t.receipt)&&threats.some(t=>t.id==='revocation')}
