import test from 'node:test';
import { runPublishedNestLab } from '../../scripts/run-published-nest-lab.mjs';
test("11.04.05 NestJS local acceptance", {timeout: 420000}, () => runPublishedNestLab("11.04.05", "testing-module-overrides"));
