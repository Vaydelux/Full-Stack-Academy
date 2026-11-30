/** 17.02.03 Notification provider adapter. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=async(request,channel)=>{const r=await request('/deliver',{method:'POST',body:JSON.stringify({id:'n1',channel})});return r.status===202;};
