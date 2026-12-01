/** Written self-assessment is not a graded quiz. A revision binds a local acknowledgment
 * to the exact authored assessment. This is a browser-owned self-report, not certification. */
export function assessmentPolicy(meta){
 if(!meta||meta.assessmentKind===undefined||meta.assessmentKind==='multiple-choice')return {kind:'multiple-choice'};
 if(meta.assessmentKind==='written-self-assessment'&&typeof meta.assessmentRevision==='string'&&/^[a-f0-9]{64}$/.test(meta.assessmentRevision))return {kind:'written-self-assessment',revision:meta.assessmentRevision};
 return {kind:'blocked'};
}
export function assessmentSatisfied(policy,id,progress){
 if(policy.kind==='multiple-choice')return Object.hasOwn(progress.quizzes??{},id)&&progress.quizzes[id]===true;
 if(policy.kind==='written-self-assessment')return Object.hasOwn(progress.writtenReviews??{},id)&&progress.writtenReviews[id]===policy.revision;
 return false;
}
export function mayRecordWritten(policy,revision,published,draft){
 return published===true&&draft===false&&policy.kind==='written-self-assessment'&&policy.revision===revision;
}
export function normalizeAssessment(policy,id,input){
 return {quiz:policy.kind==='multiple-choice'&&assessmentSatisfied(policy,id,input),written:policy.kind==='written-self-assessment'&&assessmentSatisfied(policy,id,input)?policy.revision:null};
}
