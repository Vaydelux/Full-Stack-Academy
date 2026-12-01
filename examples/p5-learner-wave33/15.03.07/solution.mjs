/** 15.03.07 Dependency metadata validation. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=x=>{try{return typeof x.version==='string'&&/^sha512-[A-Za-z0-9+/]+={0,2}$/.test(x.integrity??'')&&Buffer.from(x.integrity.slice(7),'base64').length===64&&new URL(x.resolved).protocol==='https:';}catch{return false;}};
