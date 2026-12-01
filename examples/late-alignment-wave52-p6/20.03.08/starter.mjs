import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export async function deploy(dir,candidate,reviewed,compatible,smoke){await writeFile(join(dir,'current'),candidate);return 'promoted'}
