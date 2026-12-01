import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("21.03.06 Postmortem completeness",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec('CREATE TABLE postmortem(id TEXT PRIMARY KEY,impact TEXT,timeline TEXT,cause TEXT,action TEXT,owner TEXT)');const x={id:'one',impact:'unavailable',timeline:'09:00-09:10',cause:'pool',action:'alert',owner:'ops'};solve(db,x);assert.throws(()=>solve(db,{...x,id:'two',owner:''}),assert.AssertionError);assert.equal(db.prepare('SELECT count(*) n FROM postmortem').get().n,1);
});
