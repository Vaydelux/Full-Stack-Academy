import test from 'node:test';
import assert from 'node:assert/strict';
import {page,html} from '../browser.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("22.01.07 Bounded DOM",{timeout:90000},async t=>{const {p}=await page(t,(req,res)=>html(res,solve(Array.from({length:200},(_,i)=>'Row '+i),20)));assert.equal(await p.locator('li').count(),20);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);});
