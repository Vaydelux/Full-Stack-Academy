import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,readdirSync,realpathSync} from 'node:fs';
import {join,basename,dirname} from 'node:path';
import {spawnSync} from 'node:child_process';
import pg from 'pg';
import {pair,report} from './exact-api-helpers.mjs';
assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.ACADEMY_DISPOSABLE_SUPABASE_RUNNER,'YES');
const [workArg,statusArg,...extra]=process.argv.slice(2),work=realpathSync(workArg);
assert.ok(!extra.length&&dirname(work)===realpathSync(process.env.RUNNER_TEMP)&&basename(work).startsWith('academy-supabase.'));
assert.equal(realpathSync(statusArg),join(work,'status.json'));
const status=JSON.parse(readFileSync(statusArg,'utf8')),url=new URL(status.DB_URL);
assert.equal(url.hostname,'127.0.0.1');assert.equal(url.port,'54322');assert.equal(url.pathname,'/postgres');assert.equal(url.username,'postgres');
const p=pair('14.01.04','supabase-migrations-ownership','bash'),q=pair('14.01.08','isolated-supabase-local-lab','bash');
assert.match(p.red,/supabase db push/);assert.match(q.red,/supabase db push/);
assert.match(p.green,/supabase migration new add_workspace_table/);assert.match(q.green,/supabase db reset/);
function cli(...args){
 const result=spawnSync('supabase',args,{cwd:work,encoding:'utf8',timeout:240000,maxBuffer:4*1024*1024});
 assert.ok(!result.error&&!result.signal&&result.status===0,'Local CLI failed: '+args.slice(0,2).join(' '));
}
async function db(fn){const c=new pg.Client({connectionString:url.href,connectionTimeoutMillis:5000,statement_timeout:10000});await c.connect();try{return await fn(c);}finally{await c.end();}}
cli('migration','--help');cli('db','reset','--help');cli('migration','new','add_workspace_table');
const folder=join(work,'supabase','migrations'),files=readdirSync(folder).filter(x=>/^\d+_add_workspace_table\.sql$/.test(x));assert.equal(files.length,1);
writeFileSync(join(folder,files[0]),"CREATE TABLE public.academy_workspace(id integer PRIMARY KEY, title text NOT NULL); ALTER TABLE public.academy_workspace ENABLE ROW LEVEL SECURITY; REVOKE ALL ON public.academy_workspace FROM anon, authenticated; INSERT INTO public.academy_workspace VALUES (1,'reviewed');\n");
const observe=()=>db(async c=>{const identity=(await c.query("SELECT current_database() AS db,current_user AS role")).rows[0];assert.equal(identity.db,'postgres');assert.equal(identity.role,'postgres');assert.deepEqual((await c.query('SELECT * FROM public.academy_workspace ORDER BY id')).rows,[{id:1,title:'reviewed'}]);assert.equal((await c.query("SELECT count(*)::int AS n FROM supabase_migrations.schema_migrations WHERE version=$1",[files[0].split('_')[0]])).rows[0].n,1);assert.equal((await c.query("SELECT relrowsecurity FROM pg_class WHERE oid='public.academy_workspace'::regclass")).rows[0].relrowsecurity,true);});
cli('db','reset','--local');await observe();
await db(c=>c.query("UPDATE public.academy_workspace SET title='untracked'; CREATE TABLE public.academy_untracked(id int);"));
cli('db','reset','--local');await observe();
await db(async c=>assert.equal((await c.query("SELECT to_regclass('public.academy_untracked') AS drift")).rows[0].drift,null));
report(p,['actual CLI migration generation','two local reset replays','tracked schema and RLS restored','untracked mutation removed'],['independent schema-owner conflict review and hosted deployment']);
report(q,['fresh CLI init/start/status via launcher','two actual local resets','migration history and table identity verified'],['Mailpit/browser application lifecycle and project-level operational review']);
