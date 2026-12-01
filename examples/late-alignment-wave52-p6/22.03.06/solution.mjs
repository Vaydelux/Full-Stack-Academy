import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function cost(x){const total=x.instances*x.compute+x.db+x.egress;return {total,feasible:total<=x.budget&&x.dbCapacity>=x.demand}}
