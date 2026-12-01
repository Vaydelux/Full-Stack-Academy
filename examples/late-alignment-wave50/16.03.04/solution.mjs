import {createHash,createHmac,timingSafeEqual,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {DatabaseSync,backup} from 'node:sqlite';
import {gzipSync,gunzipSync} from 'node:zlib';
export function fail(job,now){const attempts=job.attempts+1;return {...job,attempts,state:attempts>=job.max?'dead':'delayed',due:attempts>=job.max?null:now+100*2**(attempts-1)}}
