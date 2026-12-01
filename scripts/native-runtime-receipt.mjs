import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,readdirSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {manuscriptPath} from './late-phase-plan.mjs';
const configs={
 android:{ids:['24.01.01','24.01.02','24.01.08'],required:['academy-debug.apk','apk.sha256','debug-signature.txt','package-lock.json','npm-audit.json','build.log'],remaining:['actual device install and lifecycle','production signing and permissions']},
 ios:{ids:['24.01.01','24.01.02'],required:['academy-simulator.zip','app.sha256','package-lock.json','npm-audit.json','build.log'],remaining:['simulator launch and device install','Apple provisioning and signing']},
 'tauri-linux':{ids:['24.03.01','24.03.02','24.03.08'],required:['Cargo.lock','rust-tests.log','rust-build.log','binary.sha256','smoke.log'],remaining:['review generated Rust lock and advisories','signed packages, Windows/macOS and independent review']}
};
const sha=x=>createHash('sha256').update(x).digest('hex');
export function verifyNativeMarkers(mode,log){assert.ok(Object.hasOwn(configs,mode));const ids=log.trim().split(/\r?\n/).map(l=>{assert.match(l,/^ACADEMY_NATIVE_PASS \d\d\.\d\d\.\d\d$/);return l.slice('ACADEMY_NATIVE_PASS '.length);});assert.deepEqual(ids,configs[mode].ids);return ids;}
const self=fileURLToPath(import.meta.url);
if(process.argv[1]&&resolve(process.argv[1])===self){
 const [mode,dir,...extra]=process.argv.slice(2);assert.ok(dir&&!extra.length&&Object.hasOwn(configs,mode));
 const root=fileURLToPath(new URL('../',import.meta.url)),git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:8*1024*1024});
 const commit=git('rev-parse','HEAD').trim();assert.equal(commit,process.env.GITHUB_SHA);
 const ids=verifyNativeMarkers(mode,readFileSync(join(dir,'checks.log'),'utf8'));
 const paths=git('ls-files','examples/p7-native-runtime','scripts/qualify-native-runtime.sh','scripts/native-runtime-receipt.mjs','.github/workflows/native-runtime-wave.yml').trim().split('\n').sort();
 const names=readdirSync(dir).sort();for(const name of configs[mode].required)assert.ok(names.includes(name),name);
 const artifacts=names.map(name=>{const file=join(dir,name);assert.ok(statSync(file).isFile());return {name,sha256:sha(readFileSync(file))};});
 const receipt={schemaVersion:1,commit,mode,source:paths.map(path=>({path,sha256:sha(readFileSync(join(root,path)))})),artifacts,topics:ids.map(id=>({id,manuscriptSha256:sha(readFileSync(join(root,manuscriptPath(id)))),scope:'supplemental-native-fixture',remaining:configs[mode].remaining,runtimeQualified:false,publicationApproved:false})),publicationApproved:false};
 writeFileSync(join(dir,'receipt.json'),JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});
}
