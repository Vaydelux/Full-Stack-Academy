import {DatabaseSync} from 'node:sqlite';import {createHash,randomUUID,generateKeyPairSync,sign,verify} from 'node:crypto';import {readFile,writeFile,realpath,symlink,rm} from 'node:fs/promises';import {join,dirname} from 'node:path';
export function publicPoint(row,consent){return consent?{lat:Math.round(row.lat*10)/10,lon:Math.round(row.lon*10)/10}:null}
