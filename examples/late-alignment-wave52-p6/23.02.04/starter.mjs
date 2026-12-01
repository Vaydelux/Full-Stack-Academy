import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function order(db,id,fail){db.prepare('INSERT INTO outbox VALUES(?)').run(id);if(fail)return false;db.prepare('INSERT INTO orders VALUES(?)').run(id);return true}
