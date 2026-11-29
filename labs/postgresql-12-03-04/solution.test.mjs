import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runSqlPair} from '../../scripts/persistence-sql-runner.mjs';
import {runTopic} from '../../examples/p5-distributed-runtime/p3-acceptance.mjs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
test("12.03.04 actual PostgreSQL red/green",{timeout:120000},async()=>{runSqlPair({id:"12.03.04",fixture:read('../../examples/postgresql-transactions/fixture.sql'),starter:read('starter.sql'),solution:read('solution.sql'),acceptance:read('acceptance.sql')});await runTopic("12.03.04");});
