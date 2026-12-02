export const systemLessonIds:readonly string[];
export function cascadeModel(idRule:boolean,lateClass:boolean):{winner:string;specificity:string;color:string};
export function boxModel(width:number,padding:number,border:number,borderBox:boolean):{outer:number;content:number};
export function eventLoopModel(promise:boolean,timer:boolean):string[];
export function promiseModel(mode:string,reject:boolean):{status:string;items:string[]};
export function idempotencyModel(requests:number,reuse:boolean):{effects:number;replayed:number};
export function rateLimitModel(requests:number,limit:number):{accepted:number;rejected:number};
