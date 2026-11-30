/** 15.04.03 Bounded key rotation verification. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=(keys,body,sig)=>Buffer.isBuffer(sig)&&sig.length===32&&keys.some(k=>timingSafeEqual(createHmac('sha256',k).update(body).digest(),sig));
