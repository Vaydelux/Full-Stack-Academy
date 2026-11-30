/** 15.04.05 API security headers. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=async f=>{const r=await fetch(f.origin+'/health');return r.headers.get('cache-control')==='no-store'&&r.headers.get('x-content-type-options')==='nosniff'&&r.headers.get('content-type').startsWith('application/json');};
