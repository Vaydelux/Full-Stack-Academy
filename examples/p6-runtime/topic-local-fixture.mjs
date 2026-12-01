import {createServer} from 'node:http';
import {once} from 'node:events';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {DatabaseSync} from 'node:sqlite';
export function dbFixture(t){const dir=mkdtempSync(join(tmpdir(),'academy-topic-')),file=join(dir,'fixture.db'),db=new DatabaseSync(file);db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON');t.after(()=>{db.close();rmSync(dir,{recursive:true,force:true});});return {db,dir,file};}
export async function httpFixture(t,handler){const server=createServer((req,res)=>{Promise.resolve().then(()=>handler(req,res)).catch(()=>{if(!res.headersSent)res.writeHead(500);res.end();});});server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(r=>{server.close(r);server.closeAllConnections();}));const origin='http://127.0.0.1:'+server.address().port;return {origin,request:(path,options={})=>fetch(origin+path,{...options,redirect:'error',signal:options.signal??AbortSignal.timeout(3000)})};}
export async function body(req,max=65536){let n=0,parts=[];for await(const chunk of req){n+=chunk.length;if(n>max)throw Error('too-large');parts.push(chunk);}return Buffer.concat(parts);}
