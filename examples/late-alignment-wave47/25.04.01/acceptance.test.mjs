import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("25.04.01 Private original never enters public edge cache",{timeout:20000},async t=>{
const read=solve();assert.deepEqual(read('thumbnail','owner'),{status:200,body:'thumb',cache:'public'});assert.deepEqual(read('thumbnail','other'),{status:200,body:'thumb',cache:'public'});assert.deepEqual(read('original','owner'),{status:200,body:'original',cache:'private, no-store'});assert.deepEqual(read('original','other'),{status:404,cache:'no-store'});assert.deepEqual(read('original',null),{status:404,cache:'no-store'});
});
