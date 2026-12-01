import test from 'node:test';
import assert from 'node:assert/strict';
import {moduleFor,appFor,Tasks,STORE,memory,rows,UnauthorizedException,NotFoundException} from '../nest.mjs';
import {withDatabase} from '../../p5-distributed-runtime/pg-live.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("19.03.06 Forced RLS",{timeout:90000},async t=>{await withDatabase(async(p,_,s)=>{await rows(p,s);await p.query('ALTER TABLE '+s+'.task_rows ENABLE ROW LEVEL SECURITY; ALTER TABLE '+s+".task_rows FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_scope ON "+s+".task_rows USING (tenant=current_setting('academy.tenant',true))");assert.deepEqual(await solve(p,s,'alpha'),[{title:'own'}]);assert.deepEqual(await solve(p,s,'beta'),[{title:'foreign'}]);assert.equal((await p.query('SELECT count(*)::int n FROM '+s+'.task_rows')).rows[0].n,0);});});
