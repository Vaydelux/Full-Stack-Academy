/** 15.03.06 Trusted rate-limit identity. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=()=>{const counts=new Map();return (actor,body)=>{assert.ok(actor.id);const n=(counts.get(actor.id)??0)+1;counts.set(actor.id,n);return n<=2;};};
