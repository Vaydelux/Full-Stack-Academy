import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export async function sample(url,n){const out=[];for(let i=0;i<n;i++)out.push((await fetch(url)).status);return {failed:out.filter(x=>x>=500).length,recovered:out.slice(-2).every(x=>x===200),count:out.length}}
