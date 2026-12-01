import {DatabaseSync} from 'node:sqlite';import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';import {readFile,writeFile,readdir,rm} from 'node:fs/promises';import {join} from 'node:path';
export async function call(url){const r=await fetch(url);if(!r.ok)return null;const data=await r.json();return typeof data.id==='string'?{id:data.id}:null}
