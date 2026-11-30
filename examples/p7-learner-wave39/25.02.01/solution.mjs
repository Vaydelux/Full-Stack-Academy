/** 25.02.01 Validated generation boundary. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=async(generate)=>{const x=await generate();assert.equal(typeof x.answer,'string');assert.ok(Array.isArray(x.citations)&&x.citations.every(v=>typeof v==='string'));return {answer:x.answer,citations:x.citations};};
