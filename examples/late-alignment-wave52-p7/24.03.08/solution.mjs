import {DatabaseSync} from 'node:sqlite';import {createHash,randomUUID,generateKeyPairSync,sign,verify} from 'node:crypto';import {readFile,writeFile,realpath,symlink,rm} from 'node:fs/promises';import {join,dirname} from 'node:path';
export function invoke(db,cmd,id){if(cmd!=='complete-task')return false;return Boolean(db.prepare("UPDATE tasks SET state='done' WHERE id=?").run(id).changes)}
