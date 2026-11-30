/** 25.04.02 Local HLS inventory. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=s=>{assert.ok(s.startsWith('#EXTM3U\n')&&s.includes('#EXT-X-ENDLIST'));const rows=s.split('\n').filter(x=>x&&!x.startsWith('#'));assert.ok(rows.every(x=>/^[a-z0-9-]+[.]ts$/.test(x)));return rows;};
