/** 17.03.05 Document membership query. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=(db,id,tenant,user)=>db.prepare('SELECT d.body FROM doc d JOIN member m ON m.doc=d.id WHERE d.id=? AND d.tenant=? AND m.user=?').get(id,tenant,user)?.body??null;
