import {DatabaseSync} from 'node:sqlite';import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';import {readFile,writeFile,readdir,rm} from 'node:fs/promises';import {join} from 'node:path';
export function allowed(key,action,tenant){return key.tenant===tenant&&key.scopes.includes(action)&&!key.revoked}
