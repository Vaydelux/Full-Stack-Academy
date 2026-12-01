import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function decision(x){if(!x.owner||!Number.isFinite(x.errorRate)||!Number.isFinite(x.limit))return 'hold';return x.errorRate>x.limit?'abort':'continue'}
