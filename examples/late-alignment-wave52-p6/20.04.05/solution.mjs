import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function gate(x){return x.publicPorts.every(p=>p===443)&&x.privateDb&&x.restoreVerified&&x.nonRoot}
