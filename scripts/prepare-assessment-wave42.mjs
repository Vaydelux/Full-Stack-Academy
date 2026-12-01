/** Materialize an exact detached preview; never change published registries or checkpoint. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {assertP1Checkout} from './p1-publication-review.mjs';
import {topicModules,topicIds,topicPlan} from './late-topic-exercises.mjs';
import {projectGuidedCandidate} from './late-guided-candidate-wave41.mjs';
const [root,phase,input,out,...extra]=process.argv.slice(2);assert.ok(root&&['P5','P6','P7'].includes(phase)&&input&&out&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');assert.equal(process.env.GITHUB_REPOSITORY,'Vaydelux/Full-Stack-Academy');
const baseline='a3b338fc925d885b4ef7e821887dd8cddc987349',hash=b=>createHash('sha256').update(b).digest('hex'),read=p=>readFileSync(join(root,p)),catalog=JSON.parse(read('data/curriculum.json')),e=JSON.parse(readFileSync(input));
assertP1Checkout(root,{reviewOnly:true,expectedHead:baseline});assert.equal(e.editableLearnerContracts,399);assert.equal(e.commit,'6b5cf5dd7012e9eb69b8dc8f8ad6a348c567839a');assert.equal(e.publicationApproved,false);assert.equal(e.creditEnabled,false);assert.equal(e.fullAcceptanceApproved,false);
const cp=JSON.parse(read('docs/checkpoint.json'));assert.equal(cp.snapshot.publishedLessons,490);const integrated=JSON.parse(read('docs/release-evidence/learner-reading-batch-02.json'));assert.equal(integrated.topics,399);assert.equal(integrated.creditEnabled,false);
const copy=['src/lib/academy/assessment-policy.mjs','src/lib/academy/assessment-policy.d.mts','src/lib/academy/published.ts','src/lib/academy/store.ts','src/components/course/LocalLessonCompletion.tsx','src/components/course/WrittenKnowledgeCheck.tsx','scripts/validate-content.mjs','tests/assessment-policy-wave42.test.mjs','tests/assessment-store-wave42.test.ts'];
const changed=new Set(),put=(p,bytes)=>{mkdirSync(dirname(join(root,p)),{recursive:true});writeFileSync(join(root,p),bytes);changed.add(p);};for(const p of copy)put(p,readFileSync(p));
const phases={P5:[15,18,119,609],P6:[19,23,144,753],P7:[24,27,136,889]},[min,max,n,target]=phases[phase],rows=[],counts={};const modules=topicModules.filter(m=>Number(m.slice(0,2))>=min&&Number(m.slice(0,2))<=max);
for(const id of modules.flatMap(topicIds).sort()){const t=e.topics.find(t=>t.id===id),p=topicPlan(id),entry=catalog.lessons.find(l=>l.id===id);assert.ok(t&&entry);assert.equal(t.source,p.source);assert.equal(t.manuscriptSha256,p.manuscriptSha256);for(const f of [...t.files,...t.dependencies])assert.equal(hash(read(f.path)),f.sha256,'Integrated source drift '+f.path);
 const source=read(t.source).toString('utf8'),c=projectGuidedCandidate(entry,source,t),a=c.review.assessment,revision=hash(JSON.stringify({id,questions:a.questions,guide:a.markingGuide})),blockers=c.review.blockers.filter(b=>!['open-response-assessment-policy','level-schema'].includes(b.code));for(const b of blockers)counts[b.code]=(counts[b.code]??0)+1;
 // The original source is data, not executed MDX; original questions and marking guide are preserved.
 rows.push({id,title:entry.title,level:entry.level,source,sourceSha256:t.manuscriptSha256,assessmentKind:'written-self-assessment',revision,questions:a.questions,guide:a.markingGuide,starter:t.starter,acceptance:t.acceptance,remaining:t.remaining,blockers,publicationApproved:false,creditEnabled:false});
}
assert.equal(rows.length,n);assert.equal(new Set(rows.map(r=>r.id)).size,n);assert.equal(counts['reference-count']??0,{P5:35,P6:144,P7:135}[phase]);assert.ok(rows.every(r=>['Beginner','Intermediate','Advanced','Specialization','Capstone'].includes(r.level)));if(phase==='P7'){assert.equal(rows.filter(r=>r.level==='Specialization').length,96);assert.equal(rows.filter(r=>r.level==='Capstone').length,40);}const prefix='src/app/qualification-wave42/';assert.ok(!existsSync(join(root,prefix)));
put(prefix+'data.json',JSON.stringify(rows,null,2)+'\n');
put(prefix+'[lessonId]/page.tsx',`import {notFound} from 'next/navigation';
import {DraftLessonScope} from '@/components/course/DraftLessonScope';
import {WrittenKnowledgeCheck} from '@/components/course/WrittenKnowledgeCheck';
import {ReadingEditionArticle} from '@/components/course/ReadingEditionArticle';
import {ReadingPracticePanel} from '@/components/course/ReadingPracticePanel';
import rows from '../data.json';
export const metadata={robots:{index:false,follow:false},title:'Detached curriculum qualification'};
export const dynamicParams=false;
export function generateStaticParams(){return rows.map(r=>({lessonId:r.id}));}
export default async function Page({params}:{params:Promise<{lessonId:string}>}){const {lessonId}=await params,r=rows.find(x=>x.id===lessonId);if(!r)notFound();const track=Number(r.id.slice(0,2)),group=track===15?'security':track===16?'redis':track===17?'realtime':track===18?'integrations':track<=20?'p6-quality':track<=23?'p6-operations':track<=25?'p7-platforms':'p7-enterprise';return <DraftLessonScope><main className="mx-auto min-w-0 max-w-4xl px-4 py-8"><p className="text-sm font-bold">Detached review candidate — no publication or course credit</p><h1 className="text-2xl font-bold break-words">{r.title}</h1><p>{r.id} · {r.level}</p><WrittenKnowledgeCheck key={r.id} lessonId={r.id} revision={r.revision} questions={r.questions} guide={r.guide}/><ReadingPracticePanel lessonId={r.id} group={group} source={r.source}/><ReadingEditionArticle source={r.source} title={r.title}/><section aria-label="Outstanding publication requirements" className="my-6"><h2 className="font-bold">Outstanding publication requirements</h2><ul>{r.blockers.map(b=><li key={b.code}>{b.detail}</li>)}</ul></section></main></DraftLessonScope>}
`);
assertP1Checkout(root,{reviewOnly:true,expectedHead:baseline,allowedChanges:changed});assert.equal(JSON.parse(read('docs/checkpoint.json')).snapshot.publishedLessons,490);const report={schemaVersion:1,commit:process.env.GITHUB_SHA,baseline,phase,target,topics:rows.map(({id,revision,questions,guide,starter,acceptance,blockers})=>({id,revision,questions:questions.length,guideSha256:hash(guide),starter,acceptance,blockers:blockers.map(b=>b.code)})),counts,actualIntegratedLessons:490,assessmentPolicyImplemented:true,canonicalLevelSupported:true,publicationApproved:false,creditEnabled:false,applicable:false};writeFileSync(out,JSON.stringify(report,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({phase,candidates:n,target,counts,publicationApproved:false}));
