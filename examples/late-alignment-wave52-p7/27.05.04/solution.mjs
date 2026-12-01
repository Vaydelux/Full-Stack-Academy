import {DatabaseSync} from 'node:sqlite';import {createHash,randomUUID,generateKeyPairSync,sign,verify} from 'node:crypto';import {readFile,writeFile,realpath,symlink,rm} from 'node:fs/promises';import {join,dirname} from 'node:path';
export function review(bytes,x){return x.digest===createHash('sha256').update(bytes).digest('hex')&&x.prerequisites.length&&x.command&&x.expected?'review':'hold'}
