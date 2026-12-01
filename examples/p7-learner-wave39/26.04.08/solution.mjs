/** 26.04.08 Admin console HTTP contract. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=async f=>{const a=await f.client('reader')('/revoke/editor','POST',{reason:'verified synthetic request'}),b=await f.client('admin')('/revoke/editor','POST',{reason:'verified synthetic request'}),c=await f.client('editor')('/documents/doc');return [a.status,b.status,c.status];};
