import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const hash=s=>createHash('sha256').update(s).digest('hex');
const json=x=>JSON.stringify(x,null,2)+'\n';
export const extendedModules=Object.freeze(['12.03','12.04','12.05','13.01','13.02','13.03','13.04','14.01','14.02','14.03','14.04']);
const sqlKind=k=>['sql-contract','single-session-sql-semantics'].includes(k);
const familyKinds={'13.01':'manual-toolchain','13.02':'manual-prisma-integration','13.03':'manual-prisma-integration','13.04':'manual-prisma-supabase-integration','14.01':'manual-supabase-local','14.02':'manual-supabase-auth','14.03':'manual-rls-positive-negative','14.04':'manual-storage-realtime-integration'};
const performanceTopics=new Set(['12.04.01','12.04.05','12.04.07','12.04.08']);
const restoreTopics=new Set(['12.05.01','12.05.07','12.05.08']);
const operationalObligations={'12.05.01':['pitr-recovery'],'12.05.02':['replica-replay-failure'],'12.05.05':['least-privilege-denial'],'12.05.06':['pooler-load-session-compatibility'],'12.05.07':['role-extension-compatibility'],'12.05.08':['ownership-recovery-reconciliation']};
export function topicObligations(t){
 const courseModule=t.id.slice(0,5);assert.ok(extendedModules.includes(courseModule));assert.match(t.id,/^1[234]\.0[1-5]\.0[1-8]$/);
 if(courseModule==='12.03')assert.equal(t.kind,'single-session-sql-semantics');else if(courseModule.startsWith('12.'))assert.ok(['sql-contract','manual-evidence'].includes(t.kind));else assert.equal(t.kind,familyKinds[courseModule]);
 const sql=sqlKind(t.kind),concurrent=courseModule==='12.03',twoUsers=['14.03','14.04'].includes(courseModule);assert.equal(t.requiresSeparateConcurrencyReview===true,concurrent);if(twoUsers)assert.equal(t.requiresTwoAuthenticatedUsers,true);
 const runtime=[...(sql?['semantic-red-green']:[]),...(concurrent?['two-session-concurrency']:[]),...(performanceTopics.has(t.id)?['measured-performance']:[]),...(restoreTopics.has(t.id)?['logical-restore']:[]),...(!sql?['topic-specific-manual-runtime']:[]),...(operationalObligations[t.id]??[]),...(twoUsers?['two-authenticated-users']:[])];
 const supplemental=concurrent||performanceTopics.has(t.id)?'npm run qualify:postgresql:extended -- '+t.id:restoreTopics.has(t.id)?'npm run qualify:postgresql:restore':courseModule.startsWith('13.')?'npm run qualify:p4:prisma':courseModule.startsWith('14.')?'npm run qualify:p4:supabase':null;
 return {sql,concurrent,twoUsers,runtime,supplemental,executableTopicWrapper:sql,manualRequired:!sql||concurrent};
}
function once(s,re,replacement){assert.equal([...s.matchAll(re)].length,1,'Missing or ambiguous registry marker '+re);return s.replace(re,()=>replacement);}
const language={sql:'sql',ts:'ts',sh:'bash',prisma:'prisma'};
const fences=(s,lang)=>[...s.matchAll(new RegExp(String.fromCharCode(96).repeat(3)+lang+'\\n([\\s\\S]*?)\\n'+String.fromCharCode(96).repeat(3),'g'))].map(m=>m[1].trim());
const norm=s=>s.replaceAll('\r\n','\n');
/** Literal manuscript prose is not executable MDX. Preserve fenced examples,
 * inline code and the existing single-line trusted teaching components. */
export function escapeReviewProse(source){
 let fence=null;
 return source.split('\n').map(line=>{
  const marker=/^\s*(`{3,}|~{3,})/.exec(line);
  if(fence){if(marker&&marker[1][0]===fence[0]&&marker[1].length>=fence.length&&line.trim()===marker[1])fence=null;return line;}
  if(marker){fence=marker[1];return line;}
  if(/^\s*(?:import\s|<\/?(?:LearningGoals|LessonStep|Misconception|KnowledgeCheck)\b)/.test(line))return line;
  const parts=line.split(/(`+[^`\n]+`+)/g);
  return parts.map((p,i)=>i%2?p:p.replace(/(?<!\\)[{}]/g,c=>'\\'+c)).join('');
 }).join('\n');
}
export function projectPersistenceReview(courseModule,catalog,read,exists){
 assert.ok(extendedModules.includes(courseModule.id));assert.equal(courseModule.topics.length,8);assert.equal(courseModule.publicationApproved,false);assert.match(courseModule.fingerprint,/^[a-f0-9]{64}$/);
 const writes=new Map(),records=[],registry='src/content/lesson-registry.tsx',metaRegistry='src/lib/academy/published.ts',pkgPath='package.json',pkg=JSON.parse(read(pkgPath));const imports=[],cases=[],metaImports=[],aliases=[];
 const put=(p,v)=>{assert.ok(!writes.has(p)&&!exists(p),'Existing or duplicate review target '+p);writes.set(p,v);};
 for(const [p,h] of Object.entries(courseModule.shared))assert.equal(hash(read(p)),h,'Shared source drift '+p);
 const pg=courseModule.id.startsWith('12.'),fixture=Object.keys(courseModule.shared).find(p=>p.endsWith('/fixture.sql'));if(pg)assert.match(fixture,/^examples\/postgresql-(transactions|performance|operations)\/fixture\.sql$/);
 for(const [i,t] of courseModule.topics.entries()){
  assert.equal(t.id,courseModule.id+'.0'+(i+1));assert.equal(t.publicationApproved,false);assert.match(t.slug,/^[a-z][a-z0-9-]+$/);const o=topicObligations(t);
  const entry=catalog.lessons.find(l=>l.id===t.id);assert.ok(entry&&entry.title===t.title&&entry.moduleId===courseModule.id&&entry.trackId===courseModule.id.slice(0,2));
  const base=pg?'drafts/postgresql':'drafts/p4',original=base+'/lessons/'+t.id,sourceLab=base+'/labs/'+t.slug+'/';
  const keys=Object.keys(t.bindings),starter=keys.find(p=>p.startsWith(sourceLab+'starter.'));assert.ok(starter);const ext=starter.slice((sourceLab+'starter.').length);assert.ok(Object.hasOwn(language,ext)&&(pg?ext==='sql':true));
  const acceptance=o.sql?'acceptance.sql':'acceptance.md',paths=[original+'.mdx',original+'.meta.json',...['lab.json','starter.'+ext,'solution.'+ext,acceptance].map(n=>sourceLab+n)];assert.deepEqual(keys.sort(),paths.slice().sort());
  const sources=Object.fromEntries(paths.map(p=>{const s=read(p);assert.equal(hash(s),t.bindings[p],'Source drift '+p);return [p,s];}));const draft=JSON.parse(sources[paths[1]]),lab=JSON.parse(sources[paths[2]]);
  assert.equal(draft.id,t.id);assert.equal(draft.title,t.title);assert.equal(draft.reviewStatus,'unreviewed');assert.equal(lab.lessonId,t.id);assert.equal(lab.readyToPublish,false);assert.equal(lab.starter,paths[3]);assert.equal(lab.solution,paths[4]);assert.equal(o.sql?lab.acceptance:lab.acceptanceDoc,paths[5]);if(pg)assert.equal(lab.fixture,fixture);
  const before=norm(sources[paths[0]]),goals=JSON.parse(before.match(/<LearningGoals items=\{(\[.*\])\} \/>/)?.[1]??'null');assert.ok(Array.isArray(goals)&&goals.length===3&&goals.every(g=>typeof g==='string'&&g.length>=15));assert.deepEqual(fences(before,language[ext]),[norm(sources[paths[3]]).trim(),norm(sources[paths[4]]).trim()]);assert.ok(!/<LabGate\b|<script\b|dangerouslySetInnerHTML/i.test(before));
  const slug='persistence-'+t.id.replaceAll('.','-'),dir='labs/'+slug+'/',labId='lab.node.'+slug,script='lab:'+slug,command='npm run '+script;
  // Do not remove the original draft and qualification warnings. The overlay is NOT publishable.
  let article=once(before,/^import \{ LearningGoals, LessonStep, Misconception \} from '@\/components\/course\/LessonBlocks';$/gm,"import { LearningGoals, LessonStep, Misconception } from '@/components/course/LessonBlocks';");
  let headings=0;article=article.replace(/^## .+$/gm,h=>{headings++;return headings===1?'## The problem — '+h.slice(3):headings===2?'## Build the mental model — '+h.slice(3):h;});assert.ok(headings>=6);
  article=escapeReviewProse(article.replaceAll(sourceLab,dir));assert.deepEqual(fences(article,language[ext]),fences(before,language[ext]),'Projected code fences changed');
  article=once(article,/^## Official references$/gm,'## Review-only local lab\n\n**NOT PUBLISHED — no runtime or human qualification is implied.** '+(o.sql?'The proposed verifier executes the named SQL red/green contract'+(o.concurrent?' and the independent concurrency exercise.':'.'):'The proposed verifier intentionally fails until topic-specific executable acceptance is implemented.')+' Read the retained '+acceptance+' before running any exercise. '+(o.supplemental?'Supplemental exercise (not full lesson qualification): '+String.fromCharCode(96)+o.supplemental+String.fromCharCode(96)+'. ':'')+'Never use live infrastructure.\n\n'+String.fromCharCode(96)+command+String.fromCharCode(96)+'\n\n## Official references');
  for(const marker of ['## The problem','## Build the mental model','<LearningGoals','<LessonStep','<KnowledgeCheck','## Bug Hunt','## Official references'])assert.ok(article.includes(marker),'Missing '+marker+' '+t.id);assert.equal((article.match(/<LessonStep\b/g)??[]).length,3);
  const urls=draft.officialReferences;assert.ok(Array.isArray(urls)&&urls.length>=2&&urls.every(u=>new URL(u).protocol==='https:'&&article.includes(u)));const meta={id:t.id,title:t.title,description:goals[0],trackId:entry.trackId,moduleId:courseModule.id,level:entry.level,estimatedMinutes:draft.estimatedMinutes,status:'authored',reviewedAt:'2000-01-01',stack:{node:'24',...(pg?{postgresql:'17'}:courseModule.id.startsWith('13.')?{postgresql:'17',prisma:'7'}:{postgresql:'17'})},prerequisites:draft.prerequisites,objectives:goals,labId,rubric:['Explain the topic-specific invariant and relevant trust boundary.','Reproduce the negative exercise in isolated local infrastructure.','Record observed results and compare them with the acceptance contract.'],sources:urls.map((url,i)=>({label:'Official reference '+(i+1),url}))};assert.ok(meta.description.length>=40&&Number.isInteger(meta.estimatedMinutes)&&meta.estimatedMinutes>=5&&meta.estimatedMinutes<=180&&Array.isArray(meta.prerequisites)&&meta.prerequisites.every(p=>p!==t.id&&catalog.lessons.some(l=>l.id===p)));
  put('src/content/lessons/'+t.id+'.mdx',article);put('src/content/lessons/'+t.id+'.meta.json',json(meta));
  for(const [name,path] of [['starter.'+ext,paths[3]],['solution.'+ext,paths[4]],[acceptance,paths[5]]])put(dir+name,sources[path]);
  put(dir+'lab.json',json({id:labId,lessonId:t.id,title:'Persistence: '+t.title,runtime:o.sql?'postgresql-17-local':'persistence-review-blocked',status:'authored',starter:dir+'starter.'+ext,solution:dir+'solution.'+ext,tests:dir+'solution.test.mjs',verify:[command],expected:o.sql?'Run the named semantic acceptance on the instructor and intentionally broken starter.':'Topic-specific runtime acceptance must be implemented and independently qualified.',security:'Only explicitly isolated synthetic local resources; do not use production credentials.'}));
  const wrapper=o.sql?"import test from 'node:test';\nimport {readFileSync} from 'node:fs';\nimport {runSqlPair} from '../../scripts/persistence-sql-runner.mjs';\n"+(o.concurrent?"import {runTopic} from '../../examples/p5-distributed-runtime/p3-acceptance.mjs';\n":"")+"const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');\ntest("+JSON.stringify(t.id+' real acceptance')+",{timeout:120000},async()=>{runSqlPair({id:"+JSON.stringify(t.id)+",fixture:read('../../"+fixture+"'),starter:read('starter.sql'),solution:read('solution.sql'),acceptance:read('acceptance.sql')});"+(o.concurrent?'await runTopic('+JSON.stringify(t.id)+');':'')+"});\n":"import test from 'node:test';\ntest("+JSON.stringify(t.id+' missing topic-specific runtime')+",()=>{throw Error('BLOCKED: implement and qualify the real topic-specific acceptance contract before publication');});\n";
  put(dir+'solution.test.mjs',wrapper);assert.ok(!Object.hasOwn(pkg.scripts,script));pkg.scripts[script]='node --test '+dir+'solution.test.mjs';
  const suffix=t.id.replaceAll('.',''),alias='persistenceMeta'+suffix;imports.push("import PersistenceLesson"+suffix+" from './lessons/"+t.id+".mdx';");cases.push("    case '"+t.id+"': return <PersistenceLesson"+suffix+" />;");metaImports.push("import "+alias+" from '@/content/lessons/"+t.id+".meta.json';");aliases.push(alias);assert.ok(!read(registry).includes('./lessons/'+t.id+'.mdx')&&!read(metaRegistry).includes('lessons/'+t.id+'.meta.json'));
  records.push({id:t.id,kind:t.kind,...o,acceptanceSha256:hash(sources[paths[5]]),runtimeExecuted:false,publicationApproved:false});
 }
 writes.set(registry,imports.join('\n')+'\n'+once(read(registry),/^    default: return null;$/gm,cases.join('\n')+'\n    default: return null;'));
 let meta=once(read(metaRegistry),/export const MDX_METADATA = new Map\(\[/g,'export const MDX_METADATA = new Map(['+aliases.join(', ')+', ');meta=once(meta,/export const LOCAL_LAB_LESSONS = \[/g,'export const LOCAL_LAB_LESSONS = ['+aliases.join(', ')+', ');writes.set(metaRegistry,metaImports.join('\n')+'\n'+meta);writes.set(pkgPath,json(pkg));assert.equal(writes.size,59);
 return {writes,records,fingerprint:hash(json([...writes].map(([p,s])=>[p,hash(s)]))),applicable:false,publicationApproved:false};
}
