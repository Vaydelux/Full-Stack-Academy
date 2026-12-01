import {UnauthorizedException,NotFoundException} from '../nest.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=async(p,s)=>{await p.query('ALTER TABLE '+s+".task_rows ADD COLUMN state text NOT NULL DEFAULT 'open'");return true;};
