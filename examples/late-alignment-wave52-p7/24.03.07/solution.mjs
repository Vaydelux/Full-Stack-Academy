import {DatabaseSync} from 'node:sqlite';import {createHash,randomUUID,generateKeyPairSync,sign,verify} from 'node:crypto';import {readFile,writeFile,realpath,symlink,rm} from 'node:fs/promises';import {join,dirname} from 'node:path';
export function gate(x,sha){return x.sha===sha&&x.installerDigest&&x.cleanMachineLaunch&&x.platform&&x.signingStatus==='verified'?'review':'hold'}
