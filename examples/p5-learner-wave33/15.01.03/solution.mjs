/** 15.01.03 Control evidence boundary. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=async f=>{const a=await f.client('invalid')('/documents/doc');const b=await fetch(f.origin+'/health');return {authentication:a.status===401,cache:b.headers.get('cache-control')==='no-store',cryptography:false};};
