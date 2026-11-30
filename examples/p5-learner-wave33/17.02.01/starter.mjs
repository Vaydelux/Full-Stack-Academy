/** 17.02.01 Recipient notification uniqueness. Deliberately incomplete, synthetic local exercise. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=(db,id,tenant,user,event)=>{db.prepare('INSERT OR IGNORE INTO notification VALUES(?,?,?,?)').run(id,tenant,user,event);return 1;};
