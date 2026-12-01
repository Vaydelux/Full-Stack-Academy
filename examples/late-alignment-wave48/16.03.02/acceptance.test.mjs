import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("16.03.02 Scoped job envelope before side effects",{timeout:20000},async t=>{
const rows=[],a={tenant:'a'},p={id:'1',tenant:'a',kind:'receipt'},write=x=>rows.push(x);assert.equal(solve(a,p,write),true);for(const x of [{...p,id:''},{...p,tenant:'b'},{...p,admin:true},{...p,token:'fake'}])assert.equal(solve(a,x,write),false);assert.deepEqual(rows,[p]);
});
