import test from 'node:test';
import assert from 'node:assert/strict';
import {moduleFor,appFor,Tasks,STORE,memory,rows,UnauthorizedException,NotFoundException} from '../nest.mjs';
import {withDatabase} from '../../p5-distributed-runtime/pg-live.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("19.03.08 Nest database isolation",{timeout:90000},async t=>{await withDatabase(async(p,_,s)=>{await rows(p,s);const store={find:async(tenant,id)=>(await p.query('SELECT id,title,secret FROM '+s+'.task_rows WHERE tenant=$1 AND id=$2',[tenant,id])).rows[0]},req=await appFor(t,store,solve);assert.deepEqual(await(await req('one','alpha')).json(),{id:'one',title:'own'});assert.deepEqual(await(await req('one','beta')).json(),{id:'one',title:'foreign'});assert.equal((await req('one')).status,401);});});
