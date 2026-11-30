import test from 'node:test';
import {runPrismaLab} from '../../scripts/prisma-adoption-lab-runner.mjs';
test('13.01.06 disposable instructor acceptance',{timeout:900000},()=>runPrismaLab('13.01.06'));
