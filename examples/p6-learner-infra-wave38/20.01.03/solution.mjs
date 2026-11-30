import {containerPolicy} from '../../p6-quality/labs.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=async f=>{const end=Date.now()+40000;while(f.inspect().State.Health?.Status!=='healthy'){assert.ok(Date.now()<end&&f.inspect().State.Running);await delay(500);}return true;};
