import assert from 'node:assert/strict';
/** Node 24 uses spec by default. Accept exact successful summaries from either reporter. */
export function verifyReporter(stdout){
 const rows=stdout.split(/\r?\n/),format=rows.some(l=>/^ℹ tests \d+$/.test(l))?'ℹ ':'# ';
 for(const [key,count] of Object.entries({tests:1,pass:1,fail:0,cancelled:0,skipped:0,todo:0})){
  const matches=rows.filter(l=>l.startsWith(format+key+' '));assert.deepEqual(matches,[format+key+' '+count],'Missing or unsuccessful '+key+' summary');
 }
 assert.ok(!rows.some(l=>/^(?:not ok\b|✖ )/.test(l)),'Failed test');return true;
}
