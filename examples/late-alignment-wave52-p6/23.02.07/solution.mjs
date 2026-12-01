import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function valid(edges){return !edges.some(([a,b])=>a==='shared'&&['orders','billing','auth'].includes(b))}
