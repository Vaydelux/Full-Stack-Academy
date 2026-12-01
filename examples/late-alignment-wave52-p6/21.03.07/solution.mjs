import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function capacity(x){return Math.floor(Math.min(x.cpu*x.instances,x.db,x.downstream)*.8)}
