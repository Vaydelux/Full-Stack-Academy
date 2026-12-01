import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function report(rows){const p=x=>x.sort((a,b)=>a-b)[Math.ceil(x.length*.95)-1];return {p95:p(rows.map(x=>x.queue))+p(rows.map(x=>x.work)),errors:0}}
