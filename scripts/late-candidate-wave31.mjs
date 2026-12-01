/** Review-only compiled MDX, learner workbook, and exact observed acceptance boundaries. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {parseReading,safeReference} from './reading-edition.mjs';
export const hash=b=>createHash('sha256').update(b).digest('hex');
export const phaseBounds=Object.freeze({P5:[15,18,119],P6:[19,23,144],P7:[24,27,136]});
export function literalMdx(source){
 let fence=null;const out=source.split('\n').map(line=>{
  const marker=/^\s*(`{3,}|~{3,})/.exec(line);
  if(fence){if(marker&&marker[1][0]===fence[0]&&marker[1].length>=fence.length&&line.trim()===marker[1])fence=null;return line;}
  if(marker){fence=marker[1];return line;}
  // Preserve inline code and Markdown syntax; never execute literal manuscript JSX or ESM.
  const chunks=line.split(/(`+[^`\n]+`+)/g);
  return chunks.map((p,i)=>i%2?p:p.replace(/</g,'&lt;').replace(/\{/g,'&#123;').replace(/\}/g,'&#125;')).join('').replace(/^(\s*)(import|export)(?=\s)/,(_,space,word)=>space+'&#'+word.charCodeAt(0)+';'+word.slice(1));
 });assert.equal(fence,null,'Unclosed manuscript fence');return out.join('\n');
}
const text=s=>String(s).replace(/[&<>{}\[\]*_`\\|]/g,c=>'&#'+c.charCodeAt(0)+';').replace(/\r?\n/g,' ');
export function buildCandidate(topic,source,dossier,plan){
 assert.equal(dossier.id,topic.id);assert.equal(dossier.title,topic.title);assert.equal(dossier.moduleId,topic.moduleId);assert.equal(dossier.manuscript.path,plan.source);assert.equal(hash(source.replaceAll('\r\n','\n')),plan.manuscriptSha256);assert.equal(dossier.manuscript.sha256,plan.manuscriptSha256);
 assert.equal(dossier.runtime.exercise,plan.exercise);assert.equal(dossier.runtime.exerciseSha256,plan.exerciseSha256);assert.deepEqual(dossier.runtime.dependencies,plan.dependencies);assert.equal(dossier.runtime.partialExercisePassed,true);assert.equal(dossier.runtime.fullAcceptanceApproved,false);assert.ok(dossier.runtime.observedChecks.length&&dossier.runtime.remaining.length);assert.equal(dossier.adoption.applicable,false);assert.equal(dossier.adoption.creditEnabled,false);assert.equal(dossier.adoption.publicationApproved,false);
 const normalized=source.replaceAll('\r\n','\n'),original=normalized.replace(/^---\n[\s\S]*?\n---\n/,'').trimStart(),first=original.split('\n')[0];assert.equal(first,'# '+topic.title);const body=original.slice(first.length).trimStart();
 const sections=parseReading(normalized),questions=sections.findIndex(b=>b.kind==='heading'&&/^knowledge check$/i.test(b.text));assert.ok(questions>=0);const next=sections.findIndex((b,i)=>i>questions&&b.kind==='heading'),qblocks=sections.slice(questions+1,next<0?sections.length:next),prompts=qblocks.filter(b=>b.kind==='list'&&b.ordered).flatMap(b=>b.items);assert.ok(prompts.length>=2&&prompts.every(q=>q.trim().length>8),'Missing source assessment '+topic.id);
 const code=sections.filter(b=>b.kind==='code').map(b=>({language:b.language,text:b.text}));const refs=dossier.manuscript.references;assert.ok(refs.length&&refs.every(u=>safeReference(u)&&source.includes(u)));
 const heading='## Instructor evidence and remaining work',observed=dossier.runtime.observedChecks.map(s=>'- '+text(s)).join('\n'),remaining=dossier.runtime.remaining.map(s=>'- '+text(s)).join('\n');
 const article=literalMdx(body).trimEnd()+'\n\n'+heading+'\n\n**Review candidate only.** The following observations are from the source-bound partial instructor exercise. They are not independent learner grades or full runtime acceptance. Earlier manuscript qualification wording is retained as authored; this appendix describes later observed evidence.\n\n### Observed instructor checks\n\n'+observed+'\n\n### Still unverified\n\n'+remaining+'\n\n### Assessment boundary\n\nAnswer the original knowledge-check questions and submit the accompanying evidence workbook for independent review. No course completion, lab grading, publication or external-provider certification is granted.\n';
 const workbook=['# Evidence workbook — '+topic.id+' '+topic.title,'','Review candidate; complete with your own authorized synthetic fixture. No grading or course credit is provided.','','## Original knowledge check','',...prompts.flatMap((p,i)=>[String(i+1)+'. '+p,'','   Response:','','   Evidence or reproduction steps:','']),'## Positive and negative observations','','- Fixture and environment:','- Expected positive behavior:','- Actual positive behavior:','- Expected rejection or failure:','- Actual rejection or failure:','- Sanitized reproduction evidence:','','## Outstanding acceptance requirements','',...dossier.runtime.remaining.map(s=>'- '+s),'','## Independent review','','Reviewer: pending','Editorial review: pending','Accessibility / screen reader: pending','Lab grading: not certified','Publication: not approved',''].join('\n');
 const contract={schemaVersion:1,id:topic.id,title:topic.title,moduleId:topic.moduleId,level:topic.level,source:plan.source,sourceSha256:plan.manuscriptSha256,exercise:plan.exercise,exerciseSha256:plan.exerciseSha256,dependencies:plan.dependencies,questions:prompts,references:refs,observedChecks:dossier.runtime.observedChecks,remaining:dossier.runtime.remaining,partialExercisePassed:true,independentLearnerGrading:false,humanEditorialReviewed:false,humanAccessibilityReviewed:false,publicationApproved:false,creditEnabled:false,applicable:false};
 return {article,workbook,contract,code,source};
}
export async function compileCandidate(candidate,compile){
 const actual=[];let inspected=false;
 const plugin=()=>tree=>{inspected=true;function visit(n){assert.ok(!['mdxjsEsm','mdxFlowExpression','mdxTextExpression','mdxJsxFlowElement','mdxJsxTextElement','html'].includes(n.type),'Executable manuscript markup '+n.type);if(n.type==='code')actual.push({language:n.lang??'',text:n.value});if(n.type==='link')assert.ok(safeReference(n.url),'Unsafe manuscript link '+n.url);for(const c of n.children??[])visit(c);}visit(tree);};
 await compile(candidate.article,{remarkPlugins:[plugin]});assert.equal(inspected,true);assert.deepEqual(actual,candidate.code,'Original fenced code changed');return {compiled:true,executableSourceMarkup:false,preservedCodeBlocks:actual.length};
}
