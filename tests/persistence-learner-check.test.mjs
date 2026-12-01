import test from 'node:test';
import assert from 'node:assert/strict';
import {learnerIds,validateLearnerSource,evaluateLearner} from '../scripts/persistence-learner-check.mjs';
test('local learner mode rejects psql meta-commands and oversized or empty input',()=>{
 for(const s of ['', ' ', '\\! id','SELECT 1;\n\\connect postgres','x'.repeat(65537),'SELECT \u0000'])assert.throws(()=>validateLearnerSource(s));
 assert.equal(validateLearnerSource('SELECT 1;'),'SELECT 1;');assert.equal(learnerIds.length,6);
 assert.throws(()=>evaluateLearner('12.04.01','SELECT 1;',{}));
 assert.throws(()=>evaluateLearner('12.04.02','SELECT 1;',{ACADEMY_ISOLATED_PG:'YES',PG_TEST_URL:'postgres://academy_runtime:x@example.com/academy_test_exact'}));
});
