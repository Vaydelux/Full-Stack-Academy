import {containerPolicy} from '../../p6-quality/labs.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=f=>[f.exec('node','-p','require("fs").existsSync("/app/service.mjs")'),f.exec('node','-p','require("fs").existsSync("/app/node_modules")')];
