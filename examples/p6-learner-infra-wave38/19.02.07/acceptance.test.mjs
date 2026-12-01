import test from 'node:test';
import assert from 'node:assert/strict';
import {React,render,screen,cleanup,userEvent,Settings} from '../react.mjs';
import {httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
test.afterEach(cleanup);
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("19.02.07 Keyboard order",{timeout:90000},async t=>{let calls=0;render(solve(React,()=>calls++));const u=userEvent.setup();await u.tab();assert.equal(document.activeElement,screen.getByRole('textbox'));await u.tab();assert.equal(document.activeElement,screen.getByRole('button'));await u.keyboard('{Enter}');assert.equal(calls,1);});
