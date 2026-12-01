import assert from 'node:assert/strict';
/** Check process execution separately from expected result; never echo raw output or secrets. */
export function assertSetupCommandResult(result,expected,args){
 assert.ok(!result.error&&!result.signal,'Child process failed to execute');
 assert.ok(Number.isInteger(result.status),'Child exit status missing');
 assert.ok(expected===0||expected===1,'Unknown expectation');
 if(expected===0){
  if(result.status!==0){
   const output=(result.stdout??'')+'\n'+(result.stderr??'');
   const categories=['ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING','ERR_MODULE_NOT_FOUND','ERR_UNKNOWN_FILE_EXTENSION','P2002','P1001','P1012','P2021','P2022','MODULE_NOT_FOUND','SyntaxError'].filter(x=>output.includes(x));
   throw Error('Pinned CLI/compiler failed: '+args.slice(0,2).join(' ')+'; diagnostic categories: '+(categories.join(',')||'unclassified')+'; exit '+result.status);
  }
 }else assert.notEqual(result.status,0,'Expected negative CLI/compiler result');
 return result;
}
