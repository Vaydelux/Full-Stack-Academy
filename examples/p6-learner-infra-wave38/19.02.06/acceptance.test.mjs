import test from 'node:test';
import assert from 'node:assert/strict';
import {React,render,screen,cleanup,userEvent,Settings} from '../react.mjs';
import {httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
test.afterEach(cleanup);
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("19.02.06 Semantic snapshot",{timeout:90000},async t=>{const a=render(solve(React,'Synthetic')).container.innerHTML;cleanup();const b=render(solve(React,'Synthetic')).container.innerHTML;assert.equal(a,b);assert.equal(screen.getByTestId('profile').textContent,'Synthetic');});
