import {DatabaseSync} from 'node:sqlite';import {createHash,randomUUID,generateKeyPairSync,sign,verify} from 'node:crypto';import {readFile,writeFile,realpath,symlink,rm} from 'node:fs/promises';import {join,dirname} from 'node:path';
export function valid(x){return Boolean(x.scope&&x.choice&&x.alternatives?.length>=2&&x.tradeoffs?.length&&Number.isFinite(x.migrationDays))}
