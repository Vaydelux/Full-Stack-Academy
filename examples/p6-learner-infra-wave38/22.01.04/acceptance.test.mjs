import test from 'node:test';
import assert from 'node:assert/strict';
import {page,html} from '../browser.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("22.01.04 Image geometry",{timeout:90000},async t=>{const {p}=await page(t,(req,res)=>html(res,solve())),b=await p.locator('img').boundingBox();assert.deepEqual([b.width,b.height],[100,50]);});
