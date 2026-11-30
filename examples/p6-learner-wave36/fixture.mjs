import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {openJournal} from '../p6-runtime/journal.mjs';
export function journalFixture(t){const dir=mkdtempSync(join(tmpdir(),'academy-learner-journal-')),file=join(dir,'journal.db');t.after(()=>rmSync(dir,{recursive:true,force:true}));return {run(fn){const j=openJournal(file);try{return fn(j);}finally{j.close();}},child(mode){return spawnSync(process.execPath,[fileURLToPath(new URL('../p6-runtime/worker.mjs',import.meta.url)),file,mode],{encoding:'utf8',timeout:10000});}};}
