import {Settings} from '../react.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=async request=>(await(await request('/save',{method:'POST'})).json()).saved;
