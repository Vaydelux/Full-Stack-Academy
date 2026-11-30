/** 15.02.06 SSO post-verification mapping. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=x=>{assert.equal(x.signatureVerified,true);assert.equal(x.audience,'academy');assert.equal(x.issuer,'fixture-idp');assert.ok(typeof x.subject==='string'&&x.subject.length>0);return x.subject;};
