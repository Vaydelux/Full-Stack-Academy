import {DatabaseSync} from 'node:sqlite';import {createHash,randomUUID,generateKeyPairSync,sign,verify} from 'node:crypto';import {readFile,writeFile,realpath,symlink,rm} from 'node:fs/promises';import {join,dirname} from 'node:path';
export function classify(controls,now){return controls.map(c=>({id:c.id,status:c.receipt&&c.expires>now&&c.passed?'verified':'not-run'}))}
