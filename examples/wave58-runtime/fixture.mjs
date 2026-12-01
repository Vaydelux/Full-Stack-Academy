import assert from 'node:assert/strict';import {execFileSync,execFile,spawn} from 'node:child_process';import {createServer} from 'node:http';import {DatabaseSync} from 'node:sqlite';import {mkdtemp,writeFile,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
export {assert,execFile,spawn,DatabaseSync};export const cid=process.env.ACADEMY_DEPTH_CONTAINER??'',http=process.env.ACADEMY_DEPTH_HTTP??'',smtp=process.env.ACADEMY_DEPTH_SMTP??'';
export const docker=(...args)=>execFileSync('docker',args.map(String),{encoding:'utf8',timeout:30000,stdio:['ignore','pipe','pipe']}).trim();
export const sql=q=>docker('exec',cid,'psql','-X','-qAt','-v','ON_ERROR_STOP=1','-U','postgres','-d','postgres','-c',q);
export const actor=(role,q)=>{assert.ok(['tenant_a','tenant_b','viewer'].includes(role));return sql('SET ROLE '+role+'; '+q);};
export const denied=(role,q)=>assert.throws(()=>actor(role,q),e=>/permission denied|row-level security/i.test(String(e.stderr)));
export const redis=(...args)=>docker('exec',cid,'redis-cli','--raw',...args);
export const redisAs=(user,password,...args)=>docker('exec',cid,'redis-cli','--raw','--user',user,'--pass',password,...args);
export async function until(fn,n=60){for(let i=0;i<n;i++){if(await fn())return;await new Promise(r=>setTimeout(r,100));}assert.fail('bounded readiness timeout');}
export async function server(handler,fn){const s=createServer(handler);await new Promise(ok=>s.listen(0,'127.0.0.1',ok));try{await fn('http://127.0.0.1:'+s.address().port);}finally{s.closeAllConnections();await new Promise(ok=>s.close(ok));}}
export async function send(subject,body,endpoint=smtp){assert.match(endpoint,/^smtp:\/\/127\.0\.0\.1:\d+$/);assert.match(subject,/^[a-z0-9-]+$/);const dir=await mkdtemp(join(tmpdir(),'academy56-'));try{const path=join(dir,'message.txt');await writeFile(path,'From: sender@example.test\r\nTo: recipient@example.test\r\nSubject: '+subject+'\r\n\r\n'+body+'\r\n');await new Promise((resolve,reject)=>execFile('curl',['--silent','--show-error','--connect-timeout','2','--max-time','5','--url',endpoint,'--mail-from','sender@example.test','--mail-rcpt','recipient@example.test','--upload-file',path],(err)=>err?reject(err):resolve()));return 'smtp-accepted';}finally{await rm(dir,{recursive:true,force:true});}}
export async function messages(endpoint=http){assert.match(endpoint,/^http:\/\/127\.0\.0\.1:\d+$/);const response=await fetch(endpoint+'/api/v1/messages');assert.equal(response.status,200);return response.json();}

import {writeFileSync,readFileSync,chmodSync} from 'node:fs';import {randomUUID} from 'node:crypto';export {writeFileSync,readFileSync,chmodSync,join};export const baseImage=process.env.ACADEMY_DEPTH_IMAGE??'node:24-bookworm-slim';export const cmd=(c,...a)=>execFileSync(c,a,{encoding:'utf8',timeout:90000,stdio:['ignore','pipe','pipe']}).trim();export async function scratch(fn){const dir=await mkdtemp(join(tmpdir(),'academy57-'));try{return await fn(dir);}finally{await rm(dir,{recursive:true,force:true});}}export function build(dir,label){const tag='academy57-'+label+'-'+randomUUID();docker('build','--network','none','--pull=false','-t',tag,dir);return docker('image','inspect','--format','{{.Id}}',tag);}

import {createRequire} from 'node:module';import {get as httpGet} from 'node:http';export {httpGet};export const sdk=createRequire(new URL('../p5-distributed-runtime/package.json',import.meta.url));

export const wsSdk=createRequire(new URL('../p6-runtime/websocket/package.json',import.meta.url));
