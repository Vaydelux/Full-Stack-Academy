export type AssessmentPolicy={kind:'multiple-choice'}|{kind:'written-self-assessment';revision:string}|{kind:'blocked'};
export type AssessmentProgress={quizzes?:Record<string,boolean>;writtenReviews?:Record<string,string>};
export function assessmentPolicy(meta?:{assessmentKind?:unknown;assessmentRevision?:unknown}|null):AssessmentPolicy;
export function assessmentSatisfied(policy:AssessmentPolicy,id:string,progress:AssessmentProgress):boolean;
export function mayRecordWritten(policy:AssessmentPolicy,revision:string,published:boolean,draft:boolean):boolean;
export function normalizeAssessment(policy:AssessmentPolicy,id:string,input:AssessmentProgress):{quiz:boolean;written:string|null};
