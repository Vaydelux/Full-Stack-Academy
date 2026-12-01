import test from 'node:test';import assert from 'node:assert/strict';
import {React,render,screen,cleanup,userEvent,Settings,testingRequire,deferred,withBrowser,httpFixture} from '../fixture.mjs';
test.afterEach(cleanup);const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("19.02.02 Accessible role survives CSS changes",{timeout:60000},async t=>{const x=render(solve(React,'one','Save'));assert.ok(screen.queryByRole('button',{name:'Save'}));x.rerender(solve(React,'two','Save'));assert.equal(screen.getByRole('button',{name:'Save'}).className,'two');x.rerender(solve(React,'two',undefined));assert.equal(screen.queryByRole('button',{name:'Save'}),null);});
