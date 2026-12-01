import {DatabaseSync} from 'node:sqlite';import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';import {readFile,writeFile,readdir,rm} from 'node:fs/promises';import {join} from 'node:path';
export function normalize(provider,p){const id=provider==='a'?p.tracking:provider==='b'?p.shipmentId:null;return typeof id==='string'&&id.length?{id,state:'created'}:null}
