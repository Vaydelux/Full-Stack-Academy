import {containerPolicy} from '../../p6-quality/labs.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=f=>JSON.parse(f.exec('node','-e','Promise.all(["/health","/ready"].map(async p=>(await fetch("http://127.0.0.1:8080"+p)).status)).then(x=>console.log(JSON.stringify(x)))'));
