import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.01.01 Requirement traceability",{timeout:30000},async t=>{const {db}=dbFixture(t);db.exec('CREATE TABLE requirement(id TEXT PRIMARY KEY,acceptance TEXT,owner TEXT)');const x={id:'R1',acceptance:'create task',owner:'product'};solve(db,x);assert.throws(()=>solve(db,{...x,id:'R2',owner:''}));assert.equal(db.prepare('SELECT count(*) n FROM requirement').get().n,1);});
