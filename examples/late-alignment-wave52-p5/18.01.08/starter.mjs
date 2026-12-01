import {DatabaseSync} from 'node:sqlite';import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';import {readFile,writeFile,readdir,rm} from 'node:fs/promises';import {join} from 'node:path';
export async function ingest(dir,actor,tenant,bytes,scanner){const id=randomUUID();await writeFile(join(dir,id),bytes);return id}
