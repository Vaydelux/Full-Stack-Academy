import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function slo(samples){if(!samples.length)return false;const sorted=samples.map(x=>x.ms).sort((a,b)=>a-b);return sorted[Math.ceil(sorted.length*.95)-1]<=100&&samples.filter(x=>!x.ok).length/samples.length<=.01}
