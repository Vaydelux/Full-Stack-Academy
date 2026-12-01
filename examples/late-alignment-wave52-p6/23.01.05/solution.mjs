import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export async function complete(store,notify,id){if(!store.has(id))return false;store.set(id,'done');await notify(id);return true}
