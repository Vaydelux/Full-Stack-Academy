import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("17.03.03 Presence TTL independent of document revision",{timeout:20000},async()=>{let now=0;const doc={text:'draft',rev:3},p=solve(doc,()=>now);p.beat({id:'a',member:true});p.beat({id:'b',member:true});p.beat({id:'foreign',member:false});assert.deepEqual(p.read(),['a','b']);now=100;assert.deepEqual(p.read(),[]);assert.deepEqual(p.doc(),doc);});
