import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function violations(edges){return edges.filter(([a,b])=>a==='domain'&&b!=='domain'||a==='application'&&b==='infrastructure')}
