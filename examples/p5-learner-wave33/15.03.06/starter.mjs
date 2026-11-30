/** 15.03.06 Trusted rate-limit identity. Deliberately incomplete, synthetic local exercise. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=()=>{const counts=new Map();return (actor,body)=>{const n=(counts.get(body.id)??0)+1;counts.set(body.id,n);return n<=2;};};
