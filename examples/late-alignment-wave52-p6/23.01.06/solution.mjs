import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function load(db,id){const x=db.prepare('SELECT cents FROM orders WHERE id=?').get(id);return x&&Number.isSafeInteger(x.cents)&&x.cents>=0?{id,cents:x.cents}:null}
