import {once} from 'node:events';
import {createLab} from '../p6-runtime/service.mjs';
export const parent='00-'+'a'.repeat(32)+'-'+'b'.repeat(16)+'-01';
export async function serviceFixture(t,opts={}){const logs=[],lab=createLab({...opts,emit:line=>logs.push(JSON.parse(line))});lab.server.listen(0,'127.0.0.1');await once(lab.server,'listening');t.after(()=>lab.shutdown());return {lab,logs,req:(path,headers={})=>fetch('http://127.0.0.1:'+lab.server.address().port+path,{headers,signal:AbortSignal.timeout(4000)})};}
