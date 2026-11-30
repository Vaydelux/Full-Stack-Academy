/** 15.02.03 Object authorization adapter. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=async(f,actor,tenant)=>{const x=await f.client(actor,tenant)('/documents/doc');return x.status===200?x.body:null;};
