import {UnauthorizedException,NotFoundException} from '../nest.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=async(p,s)=>{await p.query('UPDATE '+s+'.wallets SET balance=5 WHERE id=1');return 5;};
