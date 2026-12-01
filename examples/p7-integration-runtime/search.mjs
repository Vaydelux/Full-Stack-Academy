import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {request,secret,jwt,until,pass} from './common.mjs';
const suite=process.argv[2],admin=secret(),docs=[
 {id:'a',tenant:'alpha',title:'Taskflow handbook'},
 {id:'b',tenant:'beta',title:'Taskflow private'},
 {id:'c',tenant:'alpha',title:'Unrelated item'}
];
let search,denied,remove;
if(suite==='meili'){
 const api=(path,opts={})=>request(path,{key:admin,...opts});
 const wait=async task=>{
  assert.ok(Number.isInteger(task.taskUid));
  await until(async()=>{const t=await api('/tasks/'+task.taskUid);assert.notEqual(t.status,'failed');assert.notEqual(t.status,'canceled');return t.status==='succeeded';});
 };
 await wait(await api('/indexes',{method:'POST',body:{uid:'academy',primaryKey:'id'},expected:[202]}));
 await wait(await api('/indexes/academy/settings/filterable-attributes',{method:'PUT',body:['tenant'],expected:[202]}));
 await wait(await api('/indexes/academy/documents',{method:'POST',body:docs,expected:[202]}));
 const key=await api('/keys',{method:'POST',body:{name:'fixture-search',actions:['search'],indexes:['academy'],expiresAt:null},expected:[201]});
 const token=jwt({apiKeyUid:key.uid,searchRules:{academy:{filter:'tenant = alpha'}},exp:Math.floor(Date.now()/1000)+120},key.key);
 search=async(q,filter)=>{const r=await api('/indexes/academy/search',{method:'POST',key:token,body:{q,...(filter?{filter}:{})}});return r.hits.map(x=>x.id).sort();};
 denied=()=>api('/indexes/academy/documents',{method:'POST',key:token,body:[docs[1]],expected:[401,403]});
 remove=async()=>wait(await api('/indexes/academy/documents/a',{method:'DELETE',expected:[202]}));
}else if(suite==='typesense'){
 const api=(path,opts={})=>request(path,{...opts,headers:{'x-typesense-api-key':opts.key??admin},key:undefined});
 await api('/collections',{method:'POST',body:{name:'academy',fields:[{name:'tenant',type:'string',facet:true},{name:'title',type:'string'}]},expected:[201]});
 for(const doc of docs)await api('/collections/academy/documents',{method:'POST',body:doc,expected:[201]});
 const key=await api('/keys',{method:'POST',body:{description:'fixture-search',actions:['documents:search'],collections:['academy']},expected:[201]});
 const params=JSON.stringify({filter_by:'tenant:=alpha',expires_at:Math.floor(Date.now()/1000)+120});
 const sig=createHmac('sha256',key.value).update(params).digest('base64');
 const token=Buffer.from(sig+key.value.slice(0,4)+params).toString('base64');
 search=async(q,filter)=>{const query=new URLSearchParams({q,query_by:'title',...(filter?{filter_by:filter}:{})});const r=await api('/collections/academy/documents/search?'+query,{key:token});return r.hits.map(x=>x.document.id).sort();};
 denied=()=>api('/collections/academy/documents',{method:'POST',key:token,body:{id:'unauthorized',tenant:'alpha',title:'bad'},expected:[401,403]});
 remove=()=>api('/collections/academy/documents/a',{method:'DELETE'});
}else throw Error('Unknown search suite');
assert.deepEqual(await search('taskflow'),['a']);
assert.deepEqual(await search('taskflow',suite==='meili'?'tenant = beta':'tenant:=beta'),[]);
await denied();
pass('18.03.06');
await remove();
assert.deepEqual(await search('taskflow'),[]);
assert.deepEqual(await search('Unrelated'),['c']);
pass('18.03.08');
