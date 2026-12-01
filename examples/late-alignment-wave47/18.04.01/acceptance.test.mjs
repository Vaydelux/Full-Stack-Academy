import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("18.04.01 Fixed provider destination and credential ownership",{timeout:20000},async t=>{
const calls=[],transport=async(url,options)=>{calls.push({url,options});return {status:200};},actor={allowed:true},input={destination:'https://provider.invalid/send',id:'one'};assert.equal((await solve(actor,input,transport)).status,200);assert.deepEqual(calls,[{url:input.destination,options:{authorization:'Bearer synthetic-fixture',body:{id:'one'}}}]);for(const [a,x] of [[{allowed:false},input],[actor,{...input,destination:'https://other.invalid/send'}],[actor,{...input,authorization:'spoof'}]])assert.equal((await solve(a,x,transport)).status,403);assert.equal(calls.length,1);
});
