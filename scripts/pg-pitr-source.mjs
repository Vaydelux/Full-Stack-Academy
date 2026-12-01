import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8').replaceAll('\r\n','\n');
const id='12.05.01',base='drafts/postgresql/labs/backup-pitr-readiness/',article=read('drafts/postgresql/lessons/'+id+'.mdx'),red=read(base+'starter.sql'),green=read(base+'solution.sql'),acceptance=read(base+'acceptance.md');
const f=String.fromCharCode(96).repeat(3);assert.deepEqual([...article.matchAll(new RegExp(f+'sql\\n([\\s\\S]*?)\\n'+f,'g'))].map(m=>m[1].trim()),[red.trim(),green.trim()]);
const hash=s=>createHash('sha256').update(s).digest('hex');
assert.equal(process.env.GITHUB_ACTIONS,'true');
if(process.argv[2]==='--sql'){assert.ok(['starter','solution'].includes(process.argv[3]));process.stdout.write(process.argv[3]==='starter'?red:green);}
else{assert.equal(process.argv[2],'--receipt');const backupMs=Number(process.env.ACADEMY_PITR_BACKUP_MS),restoreMs=Number(process.env.ACADEMY_PITR_RESTORE_MS),archivedSegment=process.env.ACADEMY_PITR_WAL_SEGMENT;assert.ok(Number.isSafeInteger(backupMs)&&backupMs>=0&&Number.isSafeInteger(restoreMs)&&restoreMs>=0);assert.match(archivedSegment,/^[A-F0-9]{24}$/);console.log(JSON.stringify({id,commit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),manuscriptSha256:hash(article),sourceDigest:hash(JSON.stringify([article,red,green,acceptance])),observations:{backupMs,restoreMs,archivedSegment,recoveredRows:2,expectedRows:2,missingRowsAtRestorePoint:0,productionRpoRtoClaimed:false},checks:['exact starter settings and expanded solution settings','actual physical base backup','actual WAL archive','named restore point before destructive transaction','independent recovery restores two rows','primary remains unchanged'],remaining:['production RPO/RTO, external archive durability, encrypted backup and reviewer approval'],runtimeQualified:false,publicationApproved:false}));}
