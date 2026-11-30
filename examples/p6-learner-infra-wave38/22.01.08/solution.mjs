import {webBudget} from '../../p6-operations/labs.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=(metrics,limits)=>webBudget(metrics,limits);
