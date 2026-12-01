import {Settings} from '../react.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=(R,save)=>R.createElement('button',{onClick:save},'Save');
