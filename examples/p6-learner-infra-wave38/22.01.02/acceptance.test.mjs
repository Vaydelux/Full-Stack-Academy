import test from 'node:test';
import assert from 'node:assert/strict';
import {page,html} from '../browser.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("22.01.02 Resource inventory",{timeout:90000},async t=>{const {p}=await page(t,(req,res)=>req.url==='/app.js'?res.writeHead(200,{'content-type':'application/javascript'}).end('window.fixture=1'):html(res,'<script src="/app.js"></script>'));assert.ok((await solve(p)).includes('/app.js'));});
