import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function approve(x,now){return x.available&&x.expires>now&&x.findings.every(f=>f.severity!=='critical'&&(f.severity!=='high'||f.reviewed))}
