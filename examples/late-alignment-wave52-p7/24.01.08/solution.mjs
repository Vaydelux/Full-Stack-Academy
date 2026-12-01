import {DatabaseSync} from 'node:sqlite';import {createHash,randomUUID,generateKeyPairSync,sign,verify} from 'node:crypto';import {readFile,writeFile,realpath,symlink,rm} from 'node:fs/promises';import {join,dirname} from 'node:path';
export function gate(x,sha,version){return x.sha===sha&&x.version===version&&x.artifact==='apk'&&x.deviceLaunch&&x.permissionDenial&&x.logDigest?'review':'hold'}
