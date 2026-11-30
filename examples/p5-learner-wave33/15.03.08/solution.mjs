/** 15.03.08 API security response contract. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=async f=>{const r=await fetch(f.origin+'/workspaces/alpha/documents/doc',{headers:{Authorization:'Bearer editor-fixture-token'}});return {status:r.status,cache:r.headers.get('cache-control'),nosniff:r.headers.get('x-content-type-options'),foreign:(await f.client('other')('/documents/doc')).status};};
