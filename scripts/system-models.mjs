// Deterministic, offline concept models; never execute learner code.
export const systemLessonIds=Object.freeze(['02.01.02','02.01.04','03.03.01','03.03.04','12.03.05','16.02.06']);
export function cascadeModel(idRule,lateClass){
 return {winner:idRule?'ID selector':lateClass?'Later class selector':'Earlier class selector',specificity:idRule?'1-0-0':'0-1-0',color:idRule?'violet':lateClass?'teal':'blue'};
}
export function boxModel(width,padding,border,borderBox){
 const inset=2*(padding+border);
 return {outer:borderBox?Math.max(width,inset):width+inset,content:borderBox?Math.max(0,width-inset):width};
}
export function eventLoopModel(promise,timer){
 return ['Script starts',...(promise?['Queue promise reaction']:[]),...(timer?['Queue timer task']:[]),'Script ends',...(promise?['Run promise reaction']:[]),...(timer?['Run timer task']:[])];
}
export function promiseModel(mode,reject){
 return mode==='allSettled'?{status:'fulfilled',items:['fulfilled',reject?'rejected':'fulfilled','fulfilled']}:{status:reject?'rejected':'fulfilled',items:reject?['Aggregate rejects; other work is not cancelled']:['All three values available']};
}
export function idempotencyModel(requests,reuse){
 return {effects:reuse?Math.min(1,requests):requests,replayed:reuse?Math.max(0,requests-1):0};
}
export function rateLimitModel(requests,limit){
 return {accepted:Math.min(requests,limit),rejected:Math.max(0,requests-limit)};
}
