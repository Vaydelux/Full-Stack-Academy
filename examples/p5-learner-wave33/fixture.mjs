import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createLab} from '../p6-runtime/service.mjs';
export async function streamFixture(t,opts={}){
 const lab=createLab(opts);lab.server.listen(0,'127.0.0.1');await once(lab.server,'listening');t.after(()=>lab.shutdown());const origin='http://127.0.0.1:'+lab.server.address().port;
 return {lab,request(path,token=lab.tokens.alpha,cursor){return fetch(origin+path,{headers:{Authorization:'Bearer '+token,...(cursor===undefined?{}:{'Last-Event-ID':String(cursor)})},signal:AbortSignal.timeout(5000)});}};
}
export async function frames(response,count){assert.equal(response.status,200);const reader=response.body.getReader();let text='';try{while((text.match(/^id: /gm)||[]).length<count){const {done,value}=await reader.read();assert.equal(done,false);text+=new TextDecoder().decode(value,{stream:true});}return [...text.matchAll(/^id: (\d+)\nevent: message\ndata: (.+)$/gm)].slice(0,count).map(m=>({id:Number(m[1]),value:JSON.parse(m[2])}));}finally{await reader.cancel();}}
