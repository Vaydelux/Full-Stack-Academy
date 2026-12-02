/** Small, deterministic teaching models. No network requests or code evaluation. */
export function httpOutcome(method,route,valid){
 if(route==='/missing')return {status:404,label:'Not Found',body:{error:'Unknown route'}};
 if(method==='POST'&&!valid)return {status:422,label:'Unprocessable Content',body:{error:'Title is required'}};
 if(method==='POST')return {status:201,label:'Created',body:{id:2,title:'Learn HTTP'}};
 return {status:200,label:'OK',body:[{id:1,title:'Read the lesson'}]};
}
export function accessOutcome(authenticated,role,sameWorkspace){
 if(!authenticated)return {status:401,reason:'Authentication: identify the caller first.'};
 if(!sameWorkspace)return {status:404,reason:'Object-level policy: conceal a task outside the caller’s workspace.'};
 if(role!=='editor')return {status:403,reason:'Authorization: a viewer cannot update the task.'};
 return {status:200,reason:'Authorized editor in the task’s workspace.'};
}
export function cacheOutcome(cached,expired){
 const hit=cached&&!expired;
 return {hit,reads:hit?0:1,steps:hit?['Request','Cache hit','Respond']:['Request','Cache miss','Read database','Populate cache','Respond']};
}
export function queueOutcome(failures,maxAttempts){
 const attempts=Math.min(failures+1,maxAttempts);
 const delivered=failures<maxAttempts;
 return {attempts,delivered,states:Array.from({length:attempts},(_,i)=>i<failures?'Failed':'Delivered'),terminal:delivered?'Delivered once':'Dead-letter / investigate'};
}
/** Nearest-rank percentile on a synthetic sample, not a production measurement. */
export function percentile(values,p){
 if(!values.length||p<=0||p>100)return null;
 const sorted=[...values].sort((a,b)=>a-b);
 return sorted[Math.ceil(p/100*sorted.length)-1];
}
