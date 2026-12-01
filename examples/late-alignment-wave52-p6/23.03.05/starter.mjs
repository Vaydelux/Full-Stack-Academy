import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export async function saga(db,charge,release){if(await charge())db.exec("UPDATE saga SET state='paid'");else{await release();db.exec("UPDATE saga SET state='released'")}}
