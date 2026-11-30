/** Compile per-topic adoption dossiers from authenticated observed evidence, not simulated approvals. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {download,sources,hash} from './wave29-artifacts.mjs';
import {topicModules,topicIds,topicPlan} from './late-topic-exercises.mjs';
import {parseReading,safeReference} from './reading-edition.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),read=p=>readFileSync(join(root,p),'utf8');
const [phase,out,...extra]=process.argv.slice(2),bounds={P5:[15,18,119,15],P6:[19,23,144,18],P7:[24,27,136,17]};assert.ok(Object.hasOwn(bounds,phase)&&out&&!extra.length);
const head=process.env.GITHUB_SHA,git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024});assert.equal(git('rev-parse','HEAD').trim(),head);for(const key of ['runtime','browser'])git('merge-base','--is-ancestor',sources[key].head,head);
// Reuse reading evidence only if actual application, curriculum and reading inputs remain unchanged.
const allowed=/^(?:scripts\/(?:remaining-persistence-|prepare-persistence-wave28|verify-persistence-candidate-wave28|automated-release-provenance|run-local-labs|wave29-artifacts|persistence-(?:replay|consolidate)-wave29|late-adoption-bundle-wave29|late-accessibility-wave29)[^/]*\.mjs|examples\/p4-foundations\/scripts\/verify-source\.mjs|eslint\.config\.mjs|\.github\/workflows\/(?:persistence-wave28|persistence-replay-wave29|late-adoption-wave29|late-accessibility-wave29)\.yml|docs\/qualification-wave-2[89]\.md)$/;
for(const p of git('diff','--name-only',sources.browser.head,head).trim().split('\n').filter(Boolean))assert.match(p,allowed,'Browser evidence dependency changed: '+p);
const runtime=JSON.parse(download('runtime',join(process.env.RUNNER_TEMP,'runtime'))['late-topic-summary.json']),browser=JSON.parse(download('browser',join(process.env.RUNNER_TEMP,'browser'))['reading-summary.json']);
assert.equal(runtime.commit,sources.runtime.head);assert.equal(runtime.partialExercisePassed,399);assert.equal(runtime.fullyAcceptedTopics,0);assert.equal(runtime.publicationApproved,false);assert.equal(runtime.humanReview,false);assert.equal(runtime.modules.length,50);
assert.equal(browser.commit,sources.browser.head);assert.equal(browser.topics,399);assert.equal(browser.browsers,2);assert.equal(browser.viewportChecks,2394);assert.equal(browser.publicationApproved,false);assert.equal(browser.labCertified,false);
const all=runtime.modules.flatMap(m=>m.topics).sort((a,b)=>a.id.localeCompare(b.id)),expected=topicModules.flatMap(topicIds).sort();assert.deepEqual(all.map(t=>t.id),expected);
const browserRows=browser.rows.flatMap(r=>r.topics.map(t=>({...t,engine:r.name.includes('-chromium-')?'chromium':'firefox',receiptSha256:r.sha256})));assert.equal(browserRows.length,798);
for(const engine of ['chromium','firefox'])assert.deepEqual(browserRows.filter(t=>t.engine===engine).map(t=>t.id).sort(),expected);
const [min,max,n,moduleCount]=bounds[phase],modules=topicModules.filter(m=>Number(m.slice(0,2))>=min&&Number(m.slice(0,2))<=max).sort();assert.equal(modules.length,moduleCount);
mkdirSync(out);const index=[];
for(const mid of modules){
 const dir=join(out,mid);mkdirSync(dir);const records=[];
 for(const id of topicIds(mid)){
  const t=all.find(t=>t.id===id),p=topicPlan(id);for(const k of Object.keys(p))assert.deepEqual(t[k],p[k],'Runtime evidence source drift '+id+' '+k);assert.equal(t.runtimeQualified,false);assert.equal(t.publicationApproved,false);assert.ok(t.checks.length&&t.remaining.length);
  const source=read(t.source),blocks=parseReading(source),headings=blocks.filter(b=>b.kind==='heading').map(b=>b.text),steps=headings.filter(h=>/^Step [123]\b/.test(h));assert.equal(steps.length,3);assert.ok(headings.some(h=>/^Knowledge check$/i.test(h)));assert.ok(headings.some(h=>/^Publication (conditions|readiness)$/i.test(h)));
  const links=[...new Set([...source.matchAll(/\]\((https:\/\/[^\s)]+)\)/g)].map(m=>m[1]))];assert.ok(links.length);for(const link of links)assert.ok(safeReference(link),'Unsafe reference '+id);
  const br=browserRows.filter(t=>t.id===id);assert.equal(br.length,2);assert.ok(br.every(t=>t.viewports===3&&t.progressUnchanged===true&&t.noindex===true));
  const dossier={id,title:t.title,moduleId:mid,phase,manuscript:{path:t.source,sha256:t.manuscriptSha256,headings,steps,references:links,referenceReachabilityChecked:false},runtime:{exercise:t.exercise,exerciseSha256:t.exerciseSha256,dependencies:t.dependencies,observedChecks:t.checks,partialExercisePassed:true,fullAcceptanceApproved:false,remaining:t.remaining},readingBrowser:{observations:br,viewportChecks:6,readingOnly:true},review:{editorial:'pending',accessibility:'pending',screenReader:'pending',independentLearnerGrading:'pending',externalProviderAcceptance:'not certified'},adoption:{eligibleForHumanReview:true,creditEnabled:false,applicable:false,publicationApproved:false}};
  const filename=id+'.json',body=JSON.stringify(dossier,null,2)+'\n';writeFileSync(join(dir,filename),body,{flag:'wx'});writeFileSync(join(dir,id+'.mdx'),source,{flag:'wx'});records.push({id,dossierSha256:hash(body),manuscriptSha256:hash(source),remaining:t.remaining.length});
 }
 const summary={module:mid,phase,topics:records,fullAcceptanceApproved:false,publicationApproved:false};writeFileSync(join(dir,'module.json'),JSON.stringify(summary,null,2)+'\n',{flag:'wx'});index.push(summary);
}
const topics=index.flatMap(m=>m.topics);assert.equal(topics.length,n);writeFileSync(join(out,'phase.json'),JSON.stringify({schemaVersion:1,phase,commit:head,sourceArtifacts:[sources.runtime,sources.browser],modules:index,topics:n,openRuntimeObligations:topics.reduce((a,t)=>a+t.remaining,0),publicationApproved:false,applicable:false},null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({phase,modules:moduleCount,topics:n,publicationApproved:false}));
