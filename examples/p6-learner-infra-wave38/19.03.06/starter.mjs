import {UnauthorizedException,NotFoundException} from '../nest.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=async(p,s,tenant)=>(await p.query('SELECT title FROM '+s+'.task_rows')).rows;
