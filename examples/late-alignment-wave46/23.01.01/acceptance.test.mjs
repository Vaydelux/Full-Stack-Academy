import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("23.01.01 Sender port isolates formatting changes",{timeout:20000},async t=>{
const out=[];const a=solve({send:order=>out.push('A:'+order.id+':'+order.total)}),b=solve({send:order=>out.push('B '+order.total+' for '+order.id)});const order={id:'o1',qty:2,price:5};assert.deepEqual(a.place(order),{total:10});assert.deepEqual(b.place(order),{total:10});assert.deepEqual(out,['A:o1:10','B 10 for o1']);
});
