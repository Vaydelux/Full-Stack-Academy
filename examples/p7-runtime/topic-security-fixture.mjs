import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openWorkspace} from './workspace.mjs';
import {makeWorkspaceServer,localClient} from './http.mjs';
export const op=(id='one',title='own',base=0)=>({id,document:'doc',base,title,deleted:false});
export const editor={actor:'editor',mfa:false},reader={actor:'reader',mfa:false},admin={actor:'admin',mfa:true},other={actor:'other',mfa:true};
export function fixture(t){const dir=mkdtempSync(join(tmpdir(),'academy-sec-topic-'));let now=100;const w=openWorkspace(join(dir,'data.db'),{now:()=>now});for(const [tenant,actor,role] of [['alpha','editor','editor'],['alpha','reader','reader'],['alpha','admin','admin'],['beta','other','editor']])w.provision(tenant,actor,role);for(const tenant of ['alpha','beta'])w.plan(tenant,{revision:1,state:'active',paidUntil:1000});t.after(()=>{w.close();rmSync(dir,{recursive:true,force:true});});return {w,dir,time:n=>now=n,now:()=>now};}
export async function httpFixture(t){const f=fixture(t),sessions=new Map([['editor-fixture-token',{...editor,expires:500}],['reader-fixture-token',{...reader,expires:500}],['admin-fixture-token',{...admin,expires:500}],['other-fixture-token',{...other,expires:500}]]),server=makeWorkspaceServer(f.w,sessions,{now:f.now}),origin=await server.listen();t.after(()=>server.close());return {...f,sessions,origin,client:(name,tenant='alpha')=>localClient(origin,name+'-fixture-token',tenant)};}
export const fault=n=>e=>e.status===n;
export function policy({actor,tenant,resource,action}){return Boolean(actor?.active&&actor.tenant===tenant&&resource.tenant===tenant&&['read','write'].includes(action)&&(action==='read'||['editor','admin'].includes(actor.role)));}
export function envelope(data){assert.ok(data&&Object.keys(data).sort().join(',')==='id,tenant,type,version'&&data.version===1&&data.type==='task.changed'&&/^[a-z0-9-]{1,64}$/.test(data.id)&&/^[a-z0-9-]{1,64}$/.test(data.tenant));return {...data};}
