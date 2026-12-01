import {DatabaseSync} from 'node:sqlite';import {createHash,randomUUID,generateKeyPairSync,sign,verify} from 'node:crypto';import {readFile,writeFile,realpath,symlink,rm} from 'node:fs/promises';import {join,dirname} from 'node:path';
export function send(db,user,device,message){const x=db.prepare('SELECT token FROM devices WHERE id=?').get(device);return x?{token:x.token,body:message}:null}
