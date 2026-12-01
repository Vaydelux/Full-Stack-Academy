import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function report(rows){const sums=rows.map(x=>x.queue+x.work).sort((a,b)=>a-b);return {p95:sums[Math.ceil(sums.length*.95)-1],errors:rows.filter(x=>!x.ok).length}}
