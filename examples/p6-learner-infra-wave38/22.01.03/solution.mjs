import {webBudget} from '../../p6-operations/labs.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=async(req,res)=>{res.setHeader('content-type','text/html');res.write('<h1>Early</h1>');await delay(50);res.end('<p>Late</p>');};
