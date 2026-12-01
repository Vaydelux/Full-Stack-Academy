import {DatabaseSync} from 'node:sqlite';import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';import {readFile,writeFile,readdir,rm} from 'node:fs/promises';import {join} from 'node:path';
export function decision(x){return x.fixed&&x.owner&&x.tests&&x.lockDigest&&x.rollback?'approve':'hold'}
