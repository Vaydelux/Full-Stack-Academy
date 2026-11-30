import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.01.04 Rendered design token",{timeout:30000},async t=>{await page(t,solve(),async p=>{assert.equal(await p.locator('button').evaluate(x=>getComputedStyle(x).padding),'8px');assert.equal(await p.locator(':root').evaluate(x=>getComputedStyle(x).getPropertyValue('--text').trim()),'#111');});});
