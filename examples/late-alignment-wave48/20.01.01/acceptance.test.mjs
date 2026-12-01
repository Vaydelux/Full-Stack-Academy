import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("20.01.01 Artifact digest policy rejects mutable tag",{timeout:20000},async t=>{
assert.equal(solve('fixture/app:latest'),false);assert.equal(solve('fixture/app@sha256:'+'a'.repeat(64)),true);assert.equal(solve('fixture/app@sha256:bad'),false);
});
