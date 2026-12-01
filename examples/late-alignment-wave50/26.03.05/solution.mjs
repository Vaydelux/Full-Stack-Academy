import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function seal(keys,version,body){const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',keys[version],iv);c.setAAD(Buffer.from(version));return {version,iv,body:Buffer.concat([c.update(body),c.final()]),tag:c.getAuthTag()}}export function open(keys,row){try{const d=createDecipheriv('aes-256-gcm',keys[row.version],row.iv);d.setAAD(Buffer.from(row.version));d.setAuthTag(row.tag);return Buffer.concat([d.update(row.body),d.final()]).toString()}catch{return null}}
