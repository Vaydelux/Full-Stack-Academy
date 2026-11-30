/** 26.03.04 Subject export and hold filter. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(db,subject,now)=>({exported:db.prepare('SELECT id FROM data WHERE subject=? ORDER BY id').all(subject).map(x=>x.id),eligible:db.prepare('SELECT id FROM data WHERE subject=? AND expires<=? AND hold=0 ORDER BY id').all(subject,now).map(x=>x.id)});
