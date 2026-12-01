import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function gate(expected,commit,rows){return rows.length===expected.length&&new Set(rows.map(x=>x.id)).size===expected.length&&expected.every(id=>rows.some(x=>x.id===id&&x.commit===commit&&x.ok))}
