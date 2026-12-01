import test from 'node:test';
import assert from 'node:assert/strict';
import {React,render,screen,cleanup,userEvent,Settings} from '../react.mjs';
import {httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
test.afterEach(cleanup);
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("19.02.03 Submit interaction",{timeout:90000},async t=>{let calls=0;render(solve(React,()=>calls++));await userEvent.setup().click(screen.getByRole('button',{name:'Save'}));assert.equal(calls,1);});
