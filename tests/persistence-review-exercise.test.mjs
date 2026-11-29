import test from 'node:test';
import assert from 'node:assert/strict';
import {suites,suiteFor,sourceBinding,verifySuiteLog} from '../scripts/persistence-review-exercise.mjs';
const hash='a'.repeat(64),bind=()=>({sourceDigest:hash});
const log=(suite,mutate=x=>x)=>suites[suite].map(id=>{
 const row=mutate({id,sourceDigest:hash,positivePassed:true,negativePassed:true,checks:['real synthetic exercise'],publicationApproved:false});
 return '# '+(suite==='data'?'TOPIC':['setup','boundaries','config','role','migrations','isolation'].includes(suite)?'SETUP_TOPIC':suite.startsWith('supabase-')?'API_TOPIC':suite==='supabase'?'RLS_TOPIC':'ADVANCED_TOPIC')+' '+JSON.stringify(row);
}).join('\n');
test('64 distinct source-bound review exercises map to actual retained assets',()=>{
 const ids=Object.values(suites).flat();assert.equal(ids.length,64);assert.equal(new Set(ids).size,64);
 for(const id of ids){assert.ok(suiteFor(id));const b=sourceBinding(id);assert.match(b.sourceDigest,/^[a-f0-9]{64}$/);assert.equal(Object.keys(b.assets).length,3);}
 assert.equal(suiteFor('12.05.02'),undefined);
});
test('all eighteen independent suite receipts bind exact topic sets and reject overclaims',()=>{
 for(const suite of Object.keys(suites)){
  const verified=verifySuiteLog(suite,log(suite),bind);assert.equal(verified.topics.length,suites[suite].length);assert.equal(verified.runtimeQualified,false);
  assert.throws(()=>verifySuiteLog(suite,'',bind));
  assert.throws(()=>verifySuiteLog(suite,log(suite,x=>({...x,sourceDigest:'b'.repeat(64)})),bind),/Source mismatch/);
  assert.throws(()=>verifySuiteLog(suite,log(suite)+'\n'+log(suite),bind),/Duplicate/);
  assert.throws(()=>verifySuiteLog(suite,log(suite,x=>({...x,publicationApproved:true})),bind));
 }
});
