import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function choose(regions,allowed){return regions.filter(x=>allowed.includes(x.name)&&x.healthy).sort((a,b)=>a.ms-b.ms)[0]?.name??null}
