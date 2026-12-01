import {DatabaseSync} from 'node:sqlite';import {createHash,randomUUID,generateKeyPairSync,sign,verify} from 'node:crypto';import {readFile,writeFile,realpath,symlink,rm} from 'node:fs/promises';import {join,dirname} from 'node:path';
export function cost(x){return x.storageGB*x.storageRate+x.egressGB*x.egressRate+x.minutes*x.processingRate}
