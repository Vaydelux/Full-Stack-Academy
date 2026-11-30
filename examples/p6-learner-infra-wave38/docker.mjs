import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';
assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');assert.equal(process.env.ACADEMY_DOCKER_ISOLATED,'YES');
assert.ok(!process.env.DOCKER_HOST&&!process.env.DOCKER_CONTEXT);
const base=process.env.ACADEMY_NODE_IMAGE;assert.match(base??'',/^node:24-bookworm-slim@sha256:[a-f0-9]{64}$/);
const tag='academy-topic-'+randomUUID(),volume=tag+'-volume',cwd=fileURLToPath(new URL('../p6-runtime/',import.meta.url));
const run=(...args)=>execFileSync('docker',args,{cwd,encoding:'utf8',timeout:180000,maxBuffer:4*1024*1024}).trim();
assert.match(run('context','inspect','--format','{{.Endpoints.docker.Host}}'),/^unix:\/\//);
const inspect=()=>JSON.parse(run('inspect',tag))[0];
test.before(()=>{assert.ok(JSON.parse(run('image','inspect',base))[0].RepoDigests.some(x=>x.endsWith('@'+base.split('@')[1])));run('build','--network','none','--pull=false','--build-arg','NODE_IMAGE='+base,'--tag',tag,'.');run('volume','create',volume);run('run','-d','--name',tag,'--network','none','--read-only','--cap-drop','ALL','--security-opt','no-new-privileges','--memory','128m','--pids-limit','64',tag);});
test.after(()=>{for(const args of [['rm','-f',tag],['volume','rm',volume],['image','rm',tag]])try{run(...args);}catch{}});

export const fixture={base,run,inspect,image:()=>JSON.parse(run('image','inspect',tag))[0],exec:(...a)=>run('exec',tag,...a),volume};
