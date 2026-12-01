import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function forecast(demands,per,cap){return demands.map(d=>({d,required:Math.min(Math.ceil(d/per),cap),feasible:true}))}
