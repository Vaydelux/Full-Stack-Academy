import assert from 'node:assert/strict';
import {createHmac,createHash} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';
export function origin(port=process.env.ACADEMY_PORT){
 assert.match(port??'',/^[1-9]\d{0,4}$/);assert.ok(Number(port)<=65535);
 return 'http://127.0.0.1:'+port;
}
export const secret=()=>{const s=process.env.ACADEMY_SECRET;assert.match(s??'',/^[a-f0-9]{64}$/);return s;};
export async function request(path,{method='GET',key,body,headers={},expected=[200],base=origin()}={}){
 assert.ok(path.startsWith('/')&&!path.startsWith('//'));
 const r=await fetch(base+path,{method,headers:{...(body===undefined?{}:{'content-type':'application/json'}),...headers,...(key?{authorization:'Bearer '+key}:{})},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(6000),redirect:'error'});
 const raw=await r.text();assert.ok(expected.includes(r.status),method+' '+path.split('?')[0]+' returned '+r.status);
 if(!raw)return null;try{return JSON.parse(raw);}catch{return raw;}
}
export async function until(fn,{ms=45000}={}){
 const end=Date.now()+ms;
 while(Date.now()<end){const value=await fn();if(value)return value;await delay(150);}
 throw Error('Timed out awaiting fixture condition');
}
export function jwt(payload,key){
 const encode=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
 const header=encode({alg:'HS256',typ:'JWT'}),body=encode(payload),message=header+'.'+body;
 return message+'.'+createHmac('sha256',key).update(message).digest('base64url');
}
export const pass=id=>console.log('ACADEMY_INTEGRATION_PASS '+id);
export const digest=x=>createHash('sha256').update(x).digest('hex');
