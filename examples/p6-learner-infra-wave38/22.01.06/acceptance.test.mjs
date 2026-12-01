import test from 'node:test';
import assert from 'node:assert/strict';
import {page,html} from '../browser.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("22.01.06 Dependent resource timing",{timeout:90000},async t=>{const {p}=await page(t,(req,res)=>req.url==='/style.css'?res.writeHead(200,{'content-type':'text/css'}).end('body{color:red}'):html(res,'<link rel="stylesheet" href="/style.css"><h1>Fixture</h1>'));assert.ok(Number.isFinite(await solve(p,'/style.css')));assert.equal(await solve(p,'/missing.css'),null);});
