import {validateRootAudit} from './root-audit-report.mjs';
import {spawnSync} from 'node:child_process';
const npm=process.platform==='win32'?'npm.cmd':'npm';
// No temporary advisory exceptions. Any high/critical finding fails closed.
let failed=false;
for(const scope of ['runtime','all']){
 const result=spawnSync(npm,['audit','--json','--audit-level=high',...(scope==='runtime'?['--omit=dev']:[])],{encoding:'utf8',maxBuffer:16*1024*1024,timeout:120000,shell:process.platform==='win32'});
 try{
  const report=validateRootAudit(result);
  console.log(scope,JSON.stringify(report.metadata.vulnerabilities));
  for(const [name,detail] of Object.entries(report.vulnerabilities)){
   if(!['high','critical'].includes(detail.severity))continue;
   console.log(JSON.stringify({scope,name,severity:detail.severity,range:detail.range,nodes:detail.nodes,via:detail.via,fix:detail.fixAvailable}));failed=true;
  }
 }catch(error){console.error(scope,'audit verification failed',error.message);failed=true;}
}
if(failed)process.exitCode=1;
