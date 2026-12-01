import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function repo(db){return {read(t,id){const x=db.prepare('SELECT id,title FROM tasks WHERE tenant=? AND id=?').get(t,id);return x?{...x}:null}}}
