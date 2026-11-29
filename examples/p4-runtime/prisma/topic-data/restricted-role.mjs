import assert from 'node:assert/strict';
import {pair,receipt} from './setup-pair.mjs';
assert.equal(process.env.GITHUB_ACTIONS,'true');
assert.equal(process.env.ACADEMY_PRISMA_ISOLATED,'YES');
const p=pair('13.04.04','restricted-database-role','sql');
if(process.argv[2]==='--sql'){
 // Both definitions are confined to a single rollback transaction on the fresh cluster.
 console.log("BEGIN; DO $$ BEGIN IF current_database()<>'academy_test_prisma' OR current_user<>'postgres' OR inet_server_addr() IS NOT NULL THEN RAISE EXCEPTION 'wrong disposable bootstrap'; END IF; END $$; CREATE SCHEMA app; CREATE TABLE app.tasks(id int PRIMARY KEY); CREATE TABLE app.private(id int PRIMARY KEY);");
 console.log(p.red);
 console.log("DO $$ BEGIN IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='academy_app' AND rolsuper) THEN RAISE EXCEPTION 'red role not superuser'; END IF; END $$; DROP ROLE academy_app;");
 console.log(p.green);
 console.log("DO $$ BEGIN IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='academy_app' AND NOT rolsuper AND NOT rolcanlogin AND NOT rolcreatedb AND NOT rolcreaterole AND NOT rolbypassrls) THEN RAISE EXCEPTION 'unsafe role flags'; END IF; END $$;");
 console.log("SET LOCAL ROLE academy_app; INSERT INTO app.tasks VALUES(1); UPDATE app.tasks SET id=2 WHERE id=1;");
 console.log("DO $$ BEGIN IF (SELECT count(*) FROM app.tasks WHERE id=2)<>1 THEN RAISE EXCEPTION 'allowed DML failed'; END IF; BEGIN DELETE FROM app.tasks; RAISE EXCEPTION 'delete should be denied'; EXCEPTION WHEN insufficient_privilege THEN NULL; END; BEGIN PERFORM * FROM app.private; RAISE EXCEPTION 'private read should be denied'; EXCEPTION WHEN insufficient_privilege THEN NULL; END; BEGIN CREATE TABLE app.unauthorized(id int); RAISE EXCEPTION 'DDL should be denied'; EXCEPTION WHEN insufficient_privilege THEN NULL; END; END $$; RESET ROLE; ROLLBACK;");
}else{
 assert.equal(process.argv[2],'--receipt');
 receipt(p,['exact red/green role DDL in rollback transaction','restricted role flags','SELECT INSERT UPDATE permitted','DELETE private read and DDL denied'],['dedicated runtime login inheritance and external pooler']);
}
