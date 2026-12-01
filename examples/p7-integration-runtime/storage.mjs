import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {origin,secret,digest,pass} from './common.mjs';
const base=new URL(origin()),access='academy-fixture',key=secret(),region='us-east-1';
const hmac=(key,data)=>createHmac('sha256',key).update(data).digest();
const encode=s=>encodeURIComponent(s).replace(/[!'()*]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase());
function sign(method,path,{seconds=60,offset=0}={}){
 assert.match(path,/^\/[a-z0-9/-]+$/);
 const now=new Date(Date.now()+offset).toISOString().replace(/[:-]|\.\d{3}/g,''),day=now.slice(0,8),scope=day+'/'+region+'/s3/aws4_request';
 const q={'X-Amz-Algorithm':'AWS4-HMAC-SHA256','X-Amz-Credential':access+'/'+scope,'X-Amz-Date':now,'X-Amz-Expires':String(seconds),'X-Amz-SignedHeaders':'host'};
 const query=Object.entries(q).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,v])=>encode(k)+'='+encode(v)).join('&');
 const canonical=[method,path,query,'host:'+base.host+'\n','host','UNSIGNED-PAYLOAD'].join('\n');
 const toSign=['AWS4-HMAC-SHA256',now,scope,digest(canonical)].join('\n');
 const signing=hmac(hmac(hmac(hmac('AWS4'+key,day),region),'s3'),'aws4_request');
 return base.origin+path+'?'+query+'&X-Amz-Signature='+hmac(signing,toSign).toString('hex');
}
async function call(url,method,expected,body){
 const r=await fetch(url,{method,body,signal:AbortSignal.timeout(6000),redirect:'error'});
 const bytes=Buffer.from(await r.arrayBuffer());assert.ok(expected.includes(r.status),method+' object operation returned '+r.status);return bytes;
}
const bucket='/academy-fixture',path=bucket+'/alpha/asset',other=bucket+'/beta/asset';
await call(sign('PUT',bucket),'PUT',[200]);
const payload=Buffer.from('synthetic authorized bytes');
await call(sign('PUT',path),'PUT',[200],payload);
await call(sign('PUT',other),'PUT',[200],Buffer.from('other synthetic bytes'));
assert.deepEqual(await call(sign('GET',path),'GET',[200]),payload);
const wrong=new URL(sign('GET',path));wrong.pathname=other;
await call(wrong,'GET',[403]);
await call(sign('GET',path,{seconds:1,offset:-60000}),'GET',[403]);
await call(sign('GET',path),'PUT',[403],Buffer.from('wrong verb'));
pass('18.01.03');
await call(base.origin+path,'GET',[403]);
assert.deepEqual(await call(sign('GET',path),'GET',[200]),payload);
pass('18.01.04');
const tampered=new URL(sign('GET',path));tampered.searchParams.set('X-Amz-Expires','600');
await call(tampered,'GET',[403]);
pass('25.04.05');
