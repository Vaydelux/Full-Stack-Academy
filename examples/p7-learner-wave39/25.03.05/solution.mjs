/** 25.03.05 Stable feature IDs. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=rows=>rows.every(x=>typeof x.id==='string'&&x.id.trim()&&validPoint(x))&&new Set(rows.map(x=>x.id)).size===rows.length;
