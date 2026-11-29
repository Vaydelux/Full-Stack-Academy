import test from 'node:test';
import assert from 'node:assert/strict';
import {escapeReviewProse} from '../scripts/persistence-review-projection.mjs';
test('literal prose never becomes an MDX expression; exact fences and teaching props preserved',()=>{
 const tick=String.fromCharCode(96),f=tick.repeat(3);
 const input=['import { LearningGoals } from "fixture";','<LearningGoals items={["{ adapter }"]} />','Pass { adapter } to PrismaClient.',f+'ts','const x = { adapter };',f,'inline '+tick+'{ adapter }'+tick+' and { data }','</LessonStep>'].join('\n');
 const out=escapeReviewProse(input);
 assert.equal(out.split('\n')[2],'Pass \\{ adapter \\} to PrismaClient.');
 assert.equal(out.split('\n')[4],'const x = { adapter };');
 assert.equal(out.split('\n')[1],input.split('\n')[1]);
 assert.equal(out.split('\n')[6],'inline '+tick+'{ adapter }'+tick+' and \\{ data \\}');
 assert.equal(escapeReviewProse(out),out);
});
