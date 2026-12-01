import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {manuscriptPath} from './late-phase-plan.mjs';

export const suites=Object.freeze({
 search:{ids:['18.03.01','18.03.02','18.03.05'],fixture:'search.sql',remaining:['production relevance, latency, indexing workload and independent review']},
 analytics:{ids:['25.01.02','25.01.03','25.01.07'],fixture:'analytics.sql',remaining:['warehouse governance, instrumentation and representative workload']},
 vector:{ids:['25.02.04'],fixture:'vector.sql',remaining:['real embedding provider, ANN recall benchmark and model grounding']},
 geo:{ids:['25.03.01','25.03.02','25.03.03','25.03.05','25.03.06'],fixture:'geo.sql',remaining:['real map SDK, privacy, representative spatial workload']},
 clickhouse:{ids:['25.01.05'],fixture:'clickhouse.sql',remaining:['server networking, production ingest, warehouse governance and comparable benchmark']},
 hls:{ids:['25.04.02'],fixture:'media.sh',remaining:['real adaptive player, bandwidth shaping, CDN and device playback']},
 thumbnail:{ids:['25.04.08'],fixture:'media.sh',remaining:['durable queue, worker concurrency, untrusted decoder sandbox and process crash recovery']}
});
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
export function buildReceipts({suite,commit,log,engine,read}){
 assert.ok(Object.hasOwn(suites,suite),'Unknown suite');
 assert.match(commit,/^[a-f0-9]{40}$/);
 assert.ok(typeof engine==='string'&&engine.trim().length>0&&engine.length<=8192);
 assert.ok(typeof log==='string'&&log.length>0&&log.length<=8*1024*1024);
 const config=suites[suite];
 const markers=log.split(/\r?\n/).filter(line=>line.startsWith('ACADEMY_SPECIALIZED_PASS ')).map(line=>line.slice('ACADEMY_SPECIALIZED_PASS '.length));
 assert.deepEqual(markers,config.ids,'Missing, extra or out-of-order successful checks');
 const paths=['.github/workflows/specialized-runtime-wave.yml','scripts/qualify-specialized-runtime.sh','scripts/specialized-runtime-receipts.mjs','scripts/late-phase-plan.mjs','examples/p7-specialized-runtime/'+config.fixture];
 const bindings=paths.map(path=>({path,sha256:sha(read(path))}));
 return {schemaVersion:1,suite,commit,engine:engine.trim(),logSha256:sha(log),bindings,topics:config.ids.map(id=>({id,manuscriptSha256:sha(read(manuscriptPath(id))),checks:['actual synthetic isolated '+suite+' fixture passed'],remaining:config.remaining,runtimeQualified:false,publicationApproved:false})),publicationApproved:false};
}
const self=fileURLToPath(import.meta.url);
if(process.argv[1]&&resolve(process.argv[1])===self){
 const [suite,dir,...extra]=process.argv.slice(2);assert.ok(dir&&!extra.length);
 const root=fileURLToPath(new URL('../',import.meta.url));
 const commit=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
 assert.equal(commit,process.env.GITHUB_SHA);
 const read=path=>readFileSync(join(root,path));
 const evidence=buildReceipts({suite,commit,log:readFileSync(join(dir,'execution.log'),'utf8'),engine:readFileSync(join(dir,'engine.txt'),'utf8'),read});
 writeFileSync(join(dir,'receipt.json'),JSON.stringify(evidence,null,2)+'\n',{flag:'wx'});
 console.log(JSON.stringify({suite,topics:evidence.topics.length,publicationApproved:false}));
}
