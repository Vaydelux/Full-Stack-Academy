import test from 'node:test';
import assert from 'node:assert/strict';
import {React,render,screen,cleanup,userEvent,Settings} from '../react.mjs';
import {httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
test.afterEach(cleanup);
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("19.02.08 Deferred submit",{timeout:90000},async t=>{let resolve;const pending=new Promise(r=>resolve=r);render(solve(React,()=>pending));await userEvent.setup().click(screen.getByRole('button',{name:'Save'}));try{assert.equal(screen.getByRole('button',{name:'Save'}).disabled,true);}finally{resolve();}await screen.findByText('Saved');assert.equal(screen.getByRole('button',{name:'Save'}).disabled,false);});
