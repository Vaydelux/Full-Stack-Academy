import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {writeFileSync,realpathSync} from 'node:fs';
import {pgConfig} from '../examples/p4-runtime/guard.mjs';
import {pair,execute} from '../examples/p4-runtime/prisma/topic-data/setup-pair.mjs';
import {PrismaClient} from '../examples/p4-runtime/prisma/generated/topic-data/client.ts';
const require=createRequire(new URL('../examples/p4-runtime/prisma/package.json',import.meta.url)),{PrismaPg}=require('@prisma/adapter-pg');
const [ca,bad,out,...extra]=process.argv.slice(2);assert.ok(ca&&bad&&out&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');
const base=new URL(pgConfig());assert.equal(base.username,'academy_prisma_learner');
function url(cert){const u=new URL(base);u.searchParams.set('sslmode','verify-full');u.searchParams.set('sslrootcert',realpathSync(cert));return u.href;}
const p=pair('13.01.04','postgres-driver-adapter','ts'),ctx={PrismaClient,PrismaPg};
async function connect(cert){return execute(p.green,{...ctx,process:{env:{DATABASE_URL:url(cert)}}},'return prisma;');}
const db=await connect(ca);
try{
 const observed=await Promise.all(Array.from({length:12},()=>db.$queryRawUnsafe("SELECT pg_backend_pid() AS pid, ssl, version, (SELECT NOT rolsuper AND NOT rolbypassrls AND NOT rolcreatedb AND NOT rolcreaterole AND NOT rolreplication FROM pg_roles WHERE rolname=current_user) AS safe, pg_sleep(0.15)::text AS waited FROM pg_stat_ssl WHERE pid=pg_backend_pid()")));
 const rows=observed.flat();assert.equal(rows.length,12);assert.ok(rows.every(r=>r.ssl===true&&/^TLSv1\.[23]$/.test(r.version)&&r.safe===true));
 const count=new Set(rows.map(r=>r.pid)).size;assert.ok(count>=2&&count<=10,'Unexpected default pool concurrency');await assert.rejects(db.$executeRawUnsafe('CREATE TABLE unauthorized_fixture(id integer)'),e=>/42501|permission denied/i.test(String(e.message)));
 const wrong=await connect(bad);try{await assert.rejects(wrong.$queryRawUnsafe('SELECT 1'),e=>/TLS|certificate|self.signed|issuer/i.test(String(e.message)));}finally{await wrong.$disconnect();}
 assert.deepEqual(await db.$queryRawUnsafe('SELECT 1::int AS n'),[{n:1}]);
 await assert.rejects(execute(p.green,{...ctx,process:{env:{}}},'return prisma;'),/DATABASE_URL is required/);
 writeFileSync(out,JSON.stringify({id:p.id,sourceDigest:p.sourceDigest,commit:process.env.GITHUB_SHA,tlsVerified:true,untrustedCertificateRejected:true,concurrentPoolPassed:true,connections:count,readOnlyRole:true,publicationApproved:false},null,2)+'\n',{flag:'wx'});
 console.log('Verified TLS, concurrent pooled reads, restricted role and untrusted certificate rejection.');
}finally{await db.$disconnect();}
