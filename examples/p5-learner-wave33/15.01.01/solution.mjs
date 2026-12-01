/** 15.01.01 Threat-control observation. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=async f=>{const a=await f.client('invalid')('/documents/doc'),b=await f.client('reader')('/sync','POST',op('two','denied',1)),c=await f.client('other')('/documents/doc');return [a.status,b.status,c.status];};
