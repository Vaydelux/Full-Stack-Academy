import {DatabaseSync} from 'node:sqlite';import {createHash,randomUUID,generateKeyPairSync,sign,verify} from 'node:crypto';import {readFile,writeFile,realpath,symlink,rm} from 'node:fs/promises';import {join,dirname} from 'node:path';
export function publish(db,id){return Boolean(db.prepare("UPDATE media SET public=1 WHERE id=? AND scan='clean' AND reviewed=1").run(id).changes)}
