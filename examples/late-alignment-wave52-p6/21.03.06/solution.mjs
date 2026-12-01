import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function valid(x){return x.timeline.length>0&&x.conditions.length>0&&x.actions.length>0&&x.actions.every(a=>a.owner&&a.due&&a.test)&&!x.blame}
