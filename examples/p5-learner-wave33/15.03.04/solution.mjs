/** 15.03.04 Outbound destination allowlist. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=value=>{try{const u=new URL(value);return u.protocol==='https:'&&u.hostname==='api.academy.invalid'&&!u.username&&!u.password&&!u.port;}catch{return false;}};
