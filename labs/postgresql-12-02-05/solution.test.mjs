import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runSqlPair} from '../../scripts/persistence-sql-runner.mjs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
test("12.02.05 actual PostgreSQL red/green",{timeout:45000},()=>runSqlPair({id:"12.02.05",fixture:read('../../examples/postgresql-modeling/fixture.sql'),starter:read('starter.sql'),solution:read('solution.sql'),acceptance:read('acceptance.sql')}));
