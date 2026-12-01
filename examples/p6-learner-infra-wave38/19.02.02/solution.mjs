import {Settings} from '../react.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=R=>R.createElement('div',null,R.createElement('label',{htmlFor:'name'},'Name'),R.createElement('input',{id:'name'}));
