/** 25.01.07 Constraint quality report. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=db=>({missing:db.prepare('SELECT count(*) n FROM orders WHERE id IS NULL').get().n,negative:db.prepare('SELECT count(*) n FROM orders WHERE amount<0').get().n});
