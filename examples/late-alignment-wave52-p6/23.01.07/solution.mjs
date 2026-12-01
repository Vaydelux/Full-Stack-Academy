import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function valid(x){return Boolean(x.context&&x.decision&&x.alternatives.length>=2&&x.consequences.length&&x.revisit)}
