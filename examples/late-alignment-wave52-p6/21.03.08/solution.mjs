import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export async function recover(url,owner){if(!owner)return false;const r=await fetch(url);return r.ok&&(await r.json()).healthy===true}
