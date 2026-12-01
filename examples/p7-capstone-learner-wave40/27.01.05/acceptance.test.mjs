import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.01.05 Public metadata",{timeout:30000},async t=>{await page(t,solve(),async p=>{assert.equal(await p.title(),'TaskFlow documentation');assert.equal(await p.locator('meta[name=description]').count(),1);assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),'https://academy.invalid/docs');});});
