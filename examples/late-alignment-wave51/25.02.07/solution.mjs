import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export async function route(providers,policy){let usage=0;for(const p of providers.filter(x=>x.region===policy.region).slice(0,2)){const r=await p.run();usage+=r.cost;if(r.ok)return {answer:r.answer,usage}}return {answer:null,usage}}
