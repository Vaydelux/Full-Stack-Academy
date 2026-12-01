/** 15.01.06 Fail-closed secret configuration. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=env=>{const s=env.APP_SECRET;if(typeof s!=='string'||s.length<32)throw Error('Missing required secret');return createHash('sha256').update(s).digest('hex');};
