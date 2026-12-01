import {UnauthorizedException,NotFoundException} from '../nest.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=async(p,s)=>{const c=await p.connect();try{await c.query('BEGIN');await c.query('UPDATE '+s+'.wallets SET balance=5 WHERE id=1');const n=(await c.query('SELECT balance FROM '+s+'.wallets WHERE id=1')).rows[0].balance;return n;}finally{await c.query('ROLLBACK');c.release();}};
