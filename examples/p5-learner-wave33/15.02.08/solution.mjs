/** 15.02.08 Object isolation regression. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=async(f,actor,tenant)=>{const r=await f.client(actor,tenant)('/documents/doc');return {status:r.status,document:r.status===200?r.body:null};};
