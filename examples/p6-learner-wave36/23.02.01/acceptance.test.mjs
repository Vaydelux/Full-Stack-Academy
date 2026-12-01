import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.02.01 Module ownership enforcement",{timeout:25000},async t=>{
const owners=new Map([['orders','order-db'],['billing','billing-db']]);assert.equal(solve(owners,'orders','order-db'),true);assert.equal(solve(owners,'orders','billing-db'),false);assert.equal(solve(owners,'unknown','order-db'),false);
});
