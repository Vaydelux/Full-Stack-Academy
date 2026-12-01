import {UnauthorizedException,NotFoundException} from '../nest.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=async(p,s,tenant)=>{const c=await p.connect();try{await c.query('BEGIN');await c.query("SELECT set_config('academy.tenant',$1,true)",[tenant]);return (await c.query('SELECT title FROM '+s+'.task_rows')).rows;}finally{await c.query('ROLLBACK');c.release();}};
