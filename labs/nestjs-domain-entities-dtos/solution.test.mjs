import test from 'node:test';
import { runPublishedNestLab } from '../../scripts/run-published-nest-lab.mjs';
test("11.03.03 NestJS local acceptance", {timeout: 420000}, () => runPublishedNestLab("11.03.03", "domain-entities-dtos"));
