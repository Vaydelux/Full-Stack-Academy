import {DatabaseSync} from 'node:sqlite';import {createHash,randomUUID,generateKeyPairSync,sign,verify} from 'node:crypto';import {readFile,writeFile,realpath,symlink,rm} from 'node:fs/promises';import {join,dirname} from 'node:path';
export async function flush(events,send){const latest=new Map(events.map(e=>[e.id,e]));for(const e of latest.values())await send(e)}
