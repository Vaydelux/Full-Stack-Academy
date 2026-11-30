import test from 'node:test';
import {runPerformanceLab} from '../../scripts/performance-lab-runner.mjs';
test('12.04.04 disposable instructor acceptance',{timeout:180000},()=>runPerformanceLab('12.04.04'));
