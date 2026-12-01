import ts from 'typescript';
const supported=new Set(['equal','strictEqual','deepEqual','deepStrictEqual','notEqual','notStrictEqual','match','doesNotMatch','ok','rejects','throws','doesNotReject','doesNotThrow','fail']);
export function assertionAnchors(source,path,id){
 const sf=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
 if(sf.parseDiagnostics.length)return {parseErrors:sf.parseDiagnostics.length,anchors:[]};
 const out=[],seen=new Set();const text=n=>n.getText(sf).replace(/\s+/g,' ').trim();
 const isTopicTest=n=>ts.isCallExpression(n)&&((ts.isIdentifier(n.expression)&&['test','it'].includes(n.expression.text))||(ts.isPropertyAccessExpression(n.expression)&&['test','it'].includes(n.expression.name.text)))&&n.arguments.length>=2&&ts.isStringLiteralLike(n.arguments[0])&&n.arguments[0].text.startsWith(id+' ');
 function scan(n){if(isTopicTest(n)){const body=n.arguments.at(-1);if(ts.isArrowFunction(body)||ts.isFunctionExpression(body))walk(body.body);return;}ts.forEachChild(n,scan);}
 function walk(n){if(ts.isCallExpression(n)&&ts.isPropertyAccessExpression(n.expression)&&ts.isIdentifier(n.expression.expression)&&n.expression.expression.text==='assert'&&supported.has(n.expression.name.text)&&n.arguments.length){const method=n.expression.name.text,actual=text(n.arguments[0]),expected=n.arguments[1]?text(n.arguments[1]):null;const line=sf.getLineAndCharacterOfPosition(n.getStart(sf)).line+1,key=method+'|'+actual+'|'+expected;if(!seen.has(key)){seen.add(key);out.push({path,line,method,actual,expected,expression:text(n),kind:['rejects','throws','notEqual','notStrictEqual','doesNotMatch','fail'].includes(method)||/^(false|null|undefined|0|401|403|404|409|429)$/.test(expected??'')?'negative-or-boundary-candidate':'positive-or-observation-candidate'});}}ts.forEachChild(n,walk);}
 scan(sf);return {parseErrors:0,anchors:out};
}
export function cards(id,title,anchors){
 const preferred=anchors.filter(a=>!['fail','doesNotThrow','doesNotReject','rejects','throws'].includes(a.method)&&a.actual.length<=240&&(a.expected??'').length<=240&&a.expression.length<=450);
 const negative=preferred.find(a=>a.kind==='negative-or-boundary-candidate'),positive=preferred.find(a=>a.kind==='positive-or-observation-candidate'),chosen=[...new Set([positive,negative,...preferred].filter(Boolean))].slice(0,3);
 return chosen.map((a,i)=>({id:id+'-e'+(i+1),prompt:'In the '+title+' fixture, what observable result must '+a.actual+' produce, and why does that result matter for this scenario?',criteria:[a.expected===null?'The observed condition must satisfy '+a.method+' for the cited fixture.':'The observed value must satisfy '+a.method+' against '+a.expected+'.','Explain the relationship to the fixture inputs and the specific behavior under review; do not claim behavior outside the test.'],maxPoints:2,anchor:{path:a.path,line:a.line,method:a.method,expression:a.expression},reviewState:'machine-drafted-needs-subject-review'}));
}
