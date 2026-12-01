import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function compare(a,b){if(a.fixture!==b.fixture||a.hardware!==b.hardware)return 'incomparable';return b.p95>a.p95+Math.max(a.variance,b.variance)?'regression':'pass'}
