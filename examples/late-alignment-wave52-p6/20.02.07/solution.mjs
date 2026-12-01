import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function merge(sha,rows,needed){return needed.every(n=>rows.filter(x=>x.name===n&&x.sha===sha&&x.ok).length===1)}
