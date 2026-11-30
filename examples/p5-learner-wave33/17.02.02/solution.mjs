/** 17.02.02 Recipient read transition. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=(db,id,tenant,user)=>db.prepare('UPDATE n SET read_at=200 WHERE id=? AND tenant=? AND user=? AND read_at IS NULL').run(id,tenant,user).changes;
