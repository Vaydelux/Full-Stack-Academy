import {webBudget} from '../../p6-operations/labs.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=(rows,limit)=>'<ul>'+rows.slice(0,limit).map(x=>'<li>'+x+'</li>').join('')+'</ul>';
