/** 17.02.05 Active tenant fan-out. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=(db,tenant,event)=>db.prepare('INSERT INTO inbox SELECT tenant,user,? FROM member WHERE tenant=? AND active=1 ON CONFLICT DO NOTHING').run(event,tenant).changes;
