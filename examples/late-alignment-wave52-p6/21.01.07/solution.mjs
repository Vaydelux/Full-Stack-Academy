import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function aggregate(rows){const counts=new Map();for(const r of rows){const k=r.route+':'+r.status;counts.set(k,(counts.get(k)??0)+1)}return counts}
