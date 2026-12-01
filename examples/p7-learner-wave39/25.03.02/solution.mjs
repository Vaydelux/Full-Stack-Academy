/** 25.03.02 Scoped bounding box. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(db,tenant,a,b,c,d)=>db.prepare('SELECT id FROM place WHERE tenant=? AND lat BETWEEN ? AND ? AND lon BETWEEN ? AND ? ORDER BY id').all(tenant,a,b,c,d).map(x=>x.id);
