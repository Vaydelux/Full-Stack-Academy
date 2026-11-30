/** 17.02.07 Conditional delivery claim. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=(db,id,now)=>db.prepare("UPDATE delivery SET status='sending',attempts=attempts+1 WHERE id=? AND status IN('pending','retry') AND next_at<=?").run(id,now).changes;
