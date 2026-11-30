/** 15.03.02 Mutation origin and token policy. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=(origin,expected,token,key)=>origin===expected&&Buffer.isBuffer(token)&&token.length===key.length&&timingSafeEqual(token,key);
