import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function met(x){return x.incident-x.backup<=x.rpo&&x.restored-x.incident<=x.rto&&x.verified}
