/** 17.03.03 Presence lease query. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=(db,tenant,now)=>db.prepare('SELECT user FROM presence WHERE tenant=? AND expires>? ORDER BY user').all(tenant,now).map(x=>x.user);
