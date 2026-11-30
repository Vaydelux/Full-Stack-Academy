/** 15.02.05 Signed claim verification. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=(key,bytes,sig,now)=>{if(!verify('sha256',bytes,key,sig))return false;try{const x=JSON.parse(bytes);return x.iss==='https://idp.invalid'&&x.aud==='academy'&&typeof x.sub==='string'&&Number.isSafeInteger(x.exp)&&x.exp>now;}catch{return false;}};
