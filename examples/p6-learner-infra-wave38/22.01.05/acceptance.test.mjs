import test from 'node:test';
import assert from 'node:assert/strict';
import {page,html} from '../browser.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("22.01.05 Resource hint",{timeout:90000},async t=>{const {p}=await page(t,(req,res)=>req.url==='/style.css'?res.writeHead(200,{'content-type':'text/css'}).end('body{margin:0}'):html(res,solve()));assert.equal(await p.locator('link[rel=preload]').count(),1);assert.equal(await p.evaluate(()=>getComputedStyle(document.body).margin),'0px');});
