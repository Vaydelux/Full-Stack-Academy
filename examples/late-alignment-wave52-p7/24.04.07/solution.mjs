import {DatabaseSync} from 'node:sqlite';import {createHash,randomUUID,generateKeyPairSync,sign,verify} from 'node:crypto';import {readFile,writeFile,realpath,symlink,rm} from 'node:fs/promises';import {join,dirname} from 'node:path';
export function gate(x){return ['privacy','signing','device','storeReview'].every(k=>x[k]?.receipt&&x[k].status==='verified')}
