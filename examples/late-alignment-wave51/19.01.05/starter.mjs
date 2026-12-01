import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export async function reserve(stock,n,send){await send(n);return n>stock?stock:stock-n}
