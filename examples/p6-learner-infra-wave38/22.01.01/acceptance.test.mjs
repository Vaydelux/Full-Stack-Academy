import test from 'node:test';
import assert from 'node:assert/strict';
import {page,html} from '../browser.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("22.01.01 Navigation timing",{timeout:90000},async t=>{const {p}=await page(t,(req,res)=>html(res,'<h1>Fixture</h1><button>Action</button>'));await p.getByRole('button').click();assert.ok(await solve(p)>=0);});
