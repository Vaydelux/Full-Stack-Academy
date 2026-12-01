import {DatabaseSync} from 'node:sqlite';import {createHash,randomUUID,generateKeyPairSync,sign,verify} from 'node:crypto';import {readFile,writeFile,realpath,symlink,rm} from 'node:fs/promises';import {join,dirname} from 'node:path';
export function cite(db,tenant,ids){return ids.map(id=>({id,body:db.prepare('SELECT body FROM sources WHERE id=?').get(id)?.body??'invented'}))}
