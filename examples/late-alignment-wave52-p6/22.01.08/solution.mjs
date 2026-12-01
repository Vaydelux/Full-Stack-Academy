import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function gate(metrics,budget){return Object.entries(budget).every(([k,v])=>Number.isFinite(metrics[k])&&metrics[k]<=v)}
