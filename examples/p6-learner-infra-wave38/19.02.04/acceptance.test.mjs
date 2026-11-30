import test from 'node:test';
import assert from 'node:assert/strict';
import {React,render,screen,cleanup,userEvent,Settings} from '../react.mjs';
import {httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
test.afterEach(cleanup);
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("19.02.04 HTTP save",{timeout:90000},async t=>{let calls=0;const f=await httpFixture(t,(req,res)=>{calls++;res.end('{"saved":true}');});render(React.createElement(Settings,{save:()=>solve(f.request)}));await userEvent.setup().click(screen.getByRole('button',{name:'Save'}));await screen.findByText('Saved');assert.equal(calls,1);});
