import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {spawn,execFileSync} from 'node:child_process';
import {createServer} from 'node:net';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {performance} from 'node:perf_hooks';
import {connectionEnvironment} from './persistence-sql-runner.mjs';
assert.equal(process.env.GITHUB_ACTIONS,'true');
const root=fileURLToPath(new URL('../',import.meta.url)),require=createRequire(join(root,'examples/p5-distributed-runtime/package.json'));
const {Client}=require('pg');
const env=connectionEnvironment(process.env.PG_TEST_URL,process.env.ACADEMY_ISOLATED_PG);
assert.equal(env.PGDATABASE,'academy_test_exact');assert.equal(env.PGUSER,'academy_runtime');assert.match(env.PGPASSWORD,/^[a-f0-9]{48}$/);
const dir=process.env.ACADEMY_EXACT_DIR,out=process.argv[2];assert.ok(dir&&out&&process.argv.length===3);
const userfile=join(dir,'users.txt');writeFileSync(userfile,'"'+env.PGUSER+'" "'+env.PGPASSWORD+'"\n',{mode:0o600,flag:'wx'});
const freePort=()=>new Promise((resolve,reject)=>{const s=createServer();s.once('error',reject);s.listen(0,'127.0.0.1',()=>{const port=s.address().port;s.close(e=>e?reject(e):resolve(port));});});
const make=port=>new Client({host:'127.0.0.1',port,user:env.PGUSER,password:env.PGPASSWORD,database:env.PGDATABASE,connectionTimeoutMillis:4000,query_timeout:10000});
async function withPooler(mode,fn){
 const port=await freePort(),config=join(dir,mode+'.ini');
 // Explicit DISCARD ALL in transaction mode is a configured behavior, not a universal claim.
 writeFileSync(config,[
 '[databases]',env.PGDATABASE+' = host=127.0.0.1 port='+env.PGPORT+' dbname='+env.PGDATABASE,
 '[pgbouncer]','listen_addr = 127.0.0.1','listen_port = '+port,'unix_socket_dir =','auth_type = plain','auth_file = '+userfile,'pool_mode = '+mode,
 'default_pool_size = 2','max_client_conn = 24','server_reset_query = DISCARD ALL','server_reset_query_always = '+(mode==='transaction'?'1':'0'),'ignore_startup_parameters = extra_float_digits','log_connections = 0','log_disconnections = 0','log_pooler_errors = 0'
 ].join('\n')+'\n',{mode:0o600,flag:'wx'});
 const p=spawn('pgbouncer',[config],{stdio:'ignore'});let exit=false,spawnError;
 p.on('exit',()=>{exit=true;});p.on('error',e=>{spawnError=e;exit=true;});
 const clients=new Set();
 async function connect(){const c=make(port);c.on('error',()=>{});clients.add(c);try{await c.connect();return c;}catch(e){clients.delete(c);await c.end().catch(()=>{});throw e;}}
 try{
  let probe;for(let i=0;i<60;i++){assert.ok(!exit&&!spawnError,'Pooler exited during startup');try{probe=await connect();break;}catch{await delay(200);}}
  assert.ok(probe,'Pooler failed readiness');await probe.end();clients.delete(probe);
  return await fn(connect);
 }finally{await Promise.allSettled([...clients].map(c=>c.end()));if(!exit){p.kill('SIGTERM');for(let i=0;i<30&&!exit;i++)await delay(100);if(!exit)p.kill('SIGKILL');}}
}
async function features(c){
 await c.query('BEGIN');
 await c.query('CREATE TEMP TABLE pooler_temp(id int)');await c.query('INSERT INTO pooler_temp VALUES(7)');
 await c.query('LISTEN academy_fixture_channel');await c.query('PREPARE academy_fixture_plan AS SELECT 7');
 await c.query('SELECT pg_advisory_lock(93421)');
 await c.query('COMMIT');
 await c.query('BEGIN');
 try{
  const rows=(await c.query("SELECT to_regclass('pg_temp.pooler_temp') IS NOT NULL AS temp, EXISTS(SELECT 1 FROM pg_listening_channels() AS s(channel) WHERE channel='academy_fixture_channel') AS listening, EXISTS(SELECT 1 FROM pg_prepared_statements WHERE name='academy_fixture_plan') AS prepared, EXISTS(SELECT 1 FROM pg_locks WHERE locktype='advisory' AND pid=pg_backend_pid() AND objid=93421) AS advisory")).rows;
  return rows[0];
 }finally{await c.query('ROLLBACK');}
}
const session=await withPooler('session',async connect=>{const c=await connect();const f=await features(c);assert.deepEqual(f,{temp:true,listening:true,prepared:true,advisory:true});return f;});
const transaction=await withPooler('transaction',async connect=>{
 const c=await connect(),f=await features(c);assert.deepEqual(f,{temp:false,listening:false,prepared:false,advisory:false});await c.end();
 const clients=await Promise.all(Array.from({length:12},()=>connect()));
 const start=performance.now(),results=await Promise.all(clients.map(async(c,i)=>{
  await c.query('BEGIN');try{const r=await c.query('SELECT pg_backend_pid() AS pid,$1::int AS value,pg_sleep(0.05)',[i]);await c.query('COMMIT');return r.rows[0];}catch(e){await c.query('ROLLBACK').catch(()=>{});throw e;}
 }));
 assert.deepEqual(results.map(r=>r.value),Array.from({length:12},(_,i)=>i));const backendCount=new Set(results.map(r=>r.pid)).size;assert.ok(backendCount>=1&&backendCount<=2);
 return {features:f,backendCount,clients:12,elapsedMs:performance.now()-start};
});
const result={actualPoolerTested:true,poolerVersion:execFileSync('pgbouncer',['--version'],{encoding:'utf8'}).split('\n')[0],sessionModeTempTableRetained:session.temp,transactionModeTempTableLost:!transaction.features.temp,sessionFeatures:session,transactionFeatures:transaction.features,configuredServerResetAlways:true,clientCount:transaction.clients,backendCount:transaction.backendCount,backendBudget:2,elapsedMs:transaction.elapsedMs,productionThroughputClaimed:false};
writeFileSync(join(out,'pooler-observations.json'),JSON.stringify(result,null,2)+'\n',{flag:'wx'});
