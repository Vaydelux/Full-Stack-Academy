import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
test("15.03.02 Same-origin CSRF mutation boundary",{timeout:20000},async t=>{
let writes=0;const f=await httpFixture(t,(req,res)=>res.writeHead(solve({auth:req.headers.authorization==='fixture',origin:req.headers.origin,csrf:req.headers['x-csrf']},()=>writes++)).end());const h={authorization:'fixture',origin:'https://app.invalid','x-csrf':'fixture-token'};for(const [headers,status] of [[h,200],[{...h,origin:'https://foreign.invalid'},403],[{...h,'x-csrf':'bad'},403],[{authorization:'fixture',origin:h.origin},403],[{...h,authorization:'bad'},401]])assert.equal((await f.request('/',{method:'POST',headers})).status,status);assert.equal(writes,1);
});
