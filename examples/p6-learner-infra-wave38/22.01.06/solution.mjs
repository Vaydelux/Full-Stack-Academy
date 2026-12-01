import {webBudget} from '../../p6-operations/labs.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=(p,path)=>p.evaluate(path=>performance.getEntriesByType('resource').find(x=>new URL(x.name).pathname===path)?.duration??null,path);
