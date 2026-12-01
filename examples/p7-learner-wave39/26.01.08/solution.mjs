/** 26.01.08 Enterprise HTTP boundaries. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=async f=>{const denied=await f.client('reader')('/revoke/editor','POST',{reason:'verified synthetic action'}),foreign=await f.client('other')('/documents/doc'),allowed=await f.client('admin')('/revoke/editor','POST',{reason:'verified synthetic action'}),revoked=await f.client('editor')('/documents/doc');return [denied.status,foreign.status,allowed.status,revoked.status];};
