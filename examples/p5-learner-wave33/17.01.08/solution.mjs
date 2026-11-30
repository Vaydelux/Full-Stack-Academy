/** 17.01.08 Bounded activity feed recovery. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=async(f,cursor,count)=>{const r=await f.request('/events?tenant=alpha',undefined,cursor);if(r.status===409)return {snapshot:true,events:[]};return {snapshot:false,events:await frames(r,count)};};
