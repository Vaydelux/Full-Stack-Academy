import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function parse(x){return [1,2].includes(x.version)&&typeof x.id==='string'&&typeof x.amount==='number'?{id:x.id,amount:x.amount}:null}
