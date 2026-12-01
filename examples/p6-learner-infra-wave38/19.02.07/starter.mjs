import {Settings} from '../react.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=(R,save)=>R.createElement('div',null,R.createElement('input',{'aria-label':'Name'}),R.createElement('button',{tabIndex:-1,onClick:save},'Save'));
