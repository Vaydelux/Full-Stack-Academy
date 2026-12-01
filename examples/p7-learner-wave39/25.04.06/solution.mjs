/** 25.04.06 Conditional moderation state. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(db,id,next)=>db.prepare("UPDATE media SET status=? WHERE id=? AND status='pending'").run(next,id).changes;
