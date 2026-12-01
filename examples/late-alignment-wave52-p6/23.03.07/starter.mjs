import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function apply(db,id){db.prepare('INSERT OR IGNORE INTO inbox VALUES(?)').run(id);db.exec('UPDATE totals SET n=n+1')}
