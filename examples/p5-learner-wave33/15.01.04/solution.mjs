/** 15.01.04 Trusted input boundary. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=(f,actor,tenant,input)=>{if(Object.hasOwn(input,'tenant'))throw Error('untrusted tenant');return f.w.apply(actor,tenant,input);};
