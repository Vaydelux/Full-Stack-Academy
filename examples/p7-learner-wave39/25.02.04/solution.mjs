/** 25.02.04 Cosine similarity. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(a,b)=>{assert.ok(a.length===b.length&&a.length>0&&[...a,...b].every(Number.isFinite));const n=Math.hypot(...a)*Math.hypot(...b);assert.ok(n>0);return a.reduce((s,x,i)=>s+x*b[i],0)/n;};
