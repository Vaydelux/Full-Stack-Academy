import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {stripTypeScriptTypes} from 'node:module';
const root=new URL('../../../../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8').replaceAll('\r\n','\n');
export function pair(id,slug,lang){
 const ext=lang==='bash'?'sh':lang;
 const base='drafts/p4/labs/'+slug+'/',article=read('drafts/p4/lessons/'+id+'.mdx'),red=read(base+'starter.'+ext),green=read(base+'solution.'+ext),acceptance=read(base+'acceptance.md');
 const fence=String.fromCharCode(96).repeat(3);
 assert.deepEqual([...article.matchAll(new RegExp(fence+lang+'\\n([\\s\\S]*?)\\n'+fence,'g'))].map(m=>m[1].trim()),[red.trim(),green.trim()]);
 assert.ok(acceptance.startsWith('# '+id+' '));
 return {id,red,green,sourceDigest:createHash('sha256').update(JSON.stringify([article,red,green,acceptance])).digest('hex')};
}
export function receipt(p,checks,remaining){
 assert.ok(checks.length&&remaining.length);
 console.log('SETUP_TOPIC '+JSON.stringify({id:p.id,sourceDigest:p.sourceDigest,checks,remaining,publicationApproved:false}));
}
export function execute(source,context,tail=''){
 const body=source.replace(/^import .*;\s*$/gm,'').replace(/^export /gm,'');
 const code=stripTypeScriptTypes('async function __lesson(){\n'+body+'\n'+tail+'\n}',{mode:'strip'});
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 return new AsyncFunction(...Object.keys(context),code+'\nreturn __lesson();')(...Object.values(context));
}
