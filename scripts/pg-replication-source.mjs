import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8').replaceAll('\r\n','\n');
const dir='drafts/postgresql/labs/replica-observability/',id='12.05.02';
const article=read('drafts/postgresql/lessons/'+id+'.mdx'),red=read(dir+'starter.sql'),green=read(dir+'solution.sql'),acceptance=read(dir+'acceptance.md');
const f=String.fromCharCode(96).repeat(3);assert.deepEqual([...article.matchAll(new RegExp(f+'sql\\n([\\s\\S]*?)\\n'+f,'g'))].map(m=>m[1].trim()),[red.trim(),green.trim()]);
const sourceDigest=createHash('sha256').update(JSON.stringify([article,red,green,acceptance])).digest('hex');
assert.equal(process.env.GITHUB_ACTIONS,'true');
if(process.argv[2]==='--sql'){assert.ok(['starter','solution'].includes(process.argv[3]));process.stdout.write(process.argv[3]==='starter'?red:green);}
else{assert.equal(process.argv[2],'--receipt');const catchupMs=Number(process.env.ACADEMY_REPL_OUTAGE_MS),walBytes=Number(process.env.ACADEMY_REPL_WAL_BYTES),targetLsn=process.env.ACADEMY_REPL_REPLAY_TARGET;assert.ok(Number.isSafeInteger(catchupMs)&&catchupMs>=0&&Number.isSafeInteger(walBytes)&&walBytes>0);assert.match(targetLsn,/^[A-F0-9]+\/[A-F0-9]+$/);console.log(JSON.stringify({id,sourceDigest,commit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),observations:{catchupMs,walBytes,targetLsn,targetReplayed:true,standbyWriteDenied:true,productionFailoverClaimed:false},checks:['two disposable PostgreSQL servers','physical base backup and WAL streaming','exact source SQL role and sender/receiver diagnostics','standby write denied','replication catch-up after standby stop/start'],remaining:['failover promotion, fencing, quantified replay lag and PITR'],runtimeQualified:false,publicationApproved:false}));}
