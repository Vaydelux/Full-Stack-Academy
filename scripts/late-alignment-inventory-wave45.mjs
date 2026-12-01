/** Review packets, not semantic qualification. Never execute manuscript or learner code. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,lstatSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {topicModules,topicIds,topicPlan} from './late-topic-exercises.mjs';
import {learnerReading} from './learner-reading-wave40.mjs';
import {parseReading} from './reading-edition.mjs';
import {collectStaticDependencies} from './late-topic-static-dependencies.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),sha=b=>createHash('sha256').update(b).digest('hex');
const git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8'}).trim();
const read=p=>{assert.ok(!p.startsWith('/')&&!p.split('/').includes('..'));const stat=lstatSync(join(root,p));assert.ok(stat.isFile()&&!stat.isSymbolicLink(),p);return readFileSync(join(root,p));};
const binding=p=>({path:p,sha256:sha(read(p))});
const phaseOf=id=>Number(id.slice(0,2))<=18?'P5':Number(id.slice(0,2))<=23?'P6':'P7';
const known={
 '15.01.01':{gap:'Original acceptance records 401/403/404 but does not assert the allowed document content or nonrevealing foreign-document body; written threat register remains manual.',supplement:'examples/late-alignment-wave45/15.01.01'},
 '19.01.01':{gap:'Original test serializes HTTP reservations; it does not create competing database sessions, or separately demonstrate the oversized request.',supplement:'examples/late-alignment-wave45/19.01.01'},
 '24.02.01':{gap:'Original acceptance proves durable enqueue, not atomic entity-plus-queue rollback and commit, or cross-account isolation.',supplement:'examples/late-alignment-wave45/24.02.01'},
 '19.02.03':{gap:'Original learner acceptance tests a submit callback, not out-of-order search results and stale rejection.',supplement:'examples/p6-react-alignment-wave44/19.02.03'}
};
export function sectionBlocks(source,pattern){const blocks=parseReading(source),i=blocks.findIndex(b=>b.kind==='heading'&&pattern.test(b.text));if(i<0)return [];const level=blocks[i].level,j=blocks.findIndex((b,k)=>k>i&&b.kind==='heading'&&b.level<=level);return blocks.slice(i+1,j<0?blocks.length:j);}
const [phase,out,...extra]=process.argv.slice(2);assert.ok(['P5','P6','P7'].includes(phase)&&out&&!extra.length);
assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');assert.equal(process.version,'v24.11.1');assert.equal(git('rev-parse','HEAD'),process.env.GITHUB_SHA);assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');
assert.equal(topicModules.length,50);assert.equal(topicModules.flatMap(topicIds).length,399);
const modules=topicModules.filter(m=>phaseOf(m)===phase).sort(),rows=[];
for(const id of modules.flatMap(topicIds)){
 const p=topicPlan(id),source=read(p.source).toString('utf8'),learner=learnerReading(id,p.source.split('/')[1]);assert.ok(learner,id);
 const dir=learner.starter.slice(0,-'starter.mjs'.length),acceptance=dir+'acceptance.test.mjs',solution=dir+'solution.mjs',files=[learner.starter,solution,acceptance,dir+'README.md'].map(binding);
 const testSource=read(acceptance).toString('utf8');assert.ok(testSource.includes(id),id+' missing test identity');
 const sections={outcomes:sectionBlocks(source,/^Learning outcomes$/i),walkthrough:sectionBlocks(source,/^Applied engineering walkthrough$/i),diagnosis:sectionBlocks(source,/^Diagnose the concrete failure$/i),independentExercise:sectionBlocks(source,/^Independent exercise and evidence$/i),publication:sectionBlocks(source,/^Publication (?:conditions|readiness)$/i)};
 assert.ok(sections.diagnosis.length&&sections.walkthrough.length&&sections.publication.length,id+' missing manuscript sections');
 const assertionLines=testSource.split(/\r?\n/).flatMap((line,i)=>/\bassert(?:\.|\s*\()/.test(line)?[{line:i+1,text:line}]:[]);
 assert.ok(assertionLines.length,id+' no assertion candidates');
 const dependencies=collectStaticDependencies(acceptance,[learner.starter,solution],read).map(binding);
 const supplement=known[id]?.supplement??(id.startsWith('19.02.')?'examples/p6-react-alignment-wave44/'+id:null);
 rows.push({id,title:p.title,module:id.slice(0,5),phase,manuscript:binding(p.source),manuscriptSha256:p.manuscriptSha256,sourceExercise:{path:p.exercise,sha256:p.exerciseSha256},learner:{files,dependencies,command:learner.learnerCommand,environment:learner.learnerNote,assertionLines,acceptanceSource:testSource},sections,knownGap:known[id]?.gap??null,supplement:supplement?{files:['starter.mjs','solution.mjs','acceptance.test.mjs','README.md'].map(x=>binding(supplement+'/'+x)),qualification:'requires separate current-source red-green and semantic review'}:null,review:{status:'unreviewed',positiveEvidence:null,negativeEvidence:null,independentExerciseEvidence:null,uncoveredRequirements:null,reviewer:null,reviewedAt:null},semanticAlignmentApproved:false,publicationApproved:false,creditEnabled:false});
}
assert.equal(modules.length,{P5:15,P6:18,P7:17}[phase]);assert.equal(rows.length,{P5:119,P6:144,P7:136}[phase]);assert.equal(new Set(rows.map(x=>x.id)).size,rows.length);assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');
writeFileSync(out,JSON.stringify({schemaVersion:1,commit:process.env.GITHUB_SHA,phase,modules,topics:rows,semanticAlignmentApproved:0,publicationApproved:false,creditEnabled:false},null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({phase,modules:modules.length,reviewPackets:rows.length,knownGaps:rows.filter(x=>x.knownGap).length,supplements:rows.filter(x=>x.supplement).length,semanticAlignmentApproved:0}));
