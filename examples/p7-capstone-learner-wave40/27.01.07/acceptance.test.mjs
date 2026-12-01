import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.01.07 Keyboard-accessible workspace",{timeout:30000},async t=>{await page(t,solve(),async p=>{assert.equal(await p.getByRole('heading',{name:'Workspace'}).count(),1);assert.equal(await p.getByRole('textbox',{name:'Task'}).count(),1);await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.id),'task');assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);});});
