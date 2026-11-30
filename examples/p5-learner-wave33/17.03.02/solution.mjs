/** 17.03.02 Compare-and-swap document save. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=(db,id,body,version)=>db.prepare('UPDATE note SET body=?,version=version+1 WHERE id=? AND version=?').run(body,id,version).changes;
