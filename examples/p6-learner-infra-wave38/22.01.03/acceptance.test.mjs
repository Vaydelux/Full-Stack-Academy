import test from 'node:test';
import assert from 'node:assert/strict';
import {page,html} from '../browser.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("22.01.03 Streamed response",{timeout:90000},async t=>{const {p}=await page(t,solve);assert.equal(await p.locator('p').count(),1);assert.equal(await p.locator('p').textContent(),'Late');});
