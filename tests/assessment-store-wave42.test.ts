import test from 'node:test';
import assert from 'node:assert/strict';
import {useAcademy,BackupDataSchema,normalizeProgress} from '../src/lib/academy/store';
import {MDX_METADATA,LOCAL_LAB_LESSONS,PUBLISHED_LESSON_IDS} from '../src/lib/academy/published';
const id='27.05.08',rev='a'.repeat(64),rubric=['Record evidence','Compare results','Identify outstanding review'];
test('actual store rejects draft credit; a synthetic published metadata fixture exercises independent self-review and backup migration',()=>{
 const saved=useAcademy.getState();useAcademy.setState({hydrated:true,progress:BackupDataSchema.parse({})});
 try{useAcademy.getState().markWrittenReviewed(id,rev);assert.equal(useAcademy.getState().progress.writtenReviews[id],undefined);assert.equal(useAcademy.getState().progress.complete[id],undefined);
 const meta={id,assessmentKind:'written-self-assessment',assessmentRevision:rev,rubric} as unknown as (typeof LOCAL_LAB_LESSONS)[number];
 MDX_METADATA.set(id,meta);LOCAL_LAB_LESSONS.push(meta);PUBLISHED_LESSON_IDS.push(id);
 try{useAcademy.getState().markQuizPassed(id);assert.equal(useAcademy.getState().progress.quizzes[id],undefined);for(let i=0;i<rubric.length;i++)useAcademy.getState().toggleRubricItem(id,i);useAcademy.getState().markLessonComplete(id);assert.equal(useAcademy.getState().progress.complete[id],undefined);useAcademy.getState().markWrittenReviewed(id,'b'.repeat(64));assert.equal(useAcademy.getState().progress.writtenReviews[id],undefined);useAcademy.getState().markWrittenReviewed(id,rev);useAcademy.getState().markLessonComplete(id);assert.equal(useAcademy.getState().progress.complete[id],true);const normalized=normalizeProgress(useAcademy.getState().progress);assert.equal(normalized.complete[id],true);assert.equal(normalized.quizzes[id],undefined);assert.equal(normalizeProgress({...normalized,writtenReviews:{[id]:'b'.repeat(64)}}).complete[id],undefined);useAcademy.getState().resetWrittenReview(id);assert.equal(useAcademy.getState().progress.complete[id],false);assert.equal(useAcademy.getState().progress.writtenReviews[id],undefined);}
 finally{MDX_METADATA.delete(id);LOCAL_LAB_LESSONS.pop();PUBLISHED_LESSON_IDS.pop();}
 }finally{useAcademy.setState(saved);}
});
