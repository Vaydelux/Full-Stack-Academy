import test from 'node:test';
import assert from 'node:assert/strict';
import {page,html} from '../browser.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("22.01.08 Transfer budget",{timeout:90000},async t=>{const {p}=await page(t,(req,res)=>html(res,'<h1>Fixture</h1>')),bytes=await p.evaluate(()=>performance.getEntriesByType('navigation')[0].transferSize),limits={lcpMs:2500,inpMs:200,cls:.1,bytes:bytes+1},sample={lcpMs:100,inpMs:10,cls:0,bytes};assert.deepEqual(solve(sample,limits),[]);assert.deepEqual(solve({...sample,bytes:bytes+2},limits),['bytes']);});
