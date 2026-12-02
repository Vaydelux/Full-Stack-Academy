export function httpOutcome(method:string,route:string,valid:boolean):{status:number;label:string;body:unknown};
export function accessOutcome(authenticated:boolean,role:string,sameWorkspace:boolean):{status:number;reason:string};
export function cacheOutcome(cached:boolean,expired:boolean):{hit:boolean;reads:number;steps:string[]};
export function queueOutcome(failures:number,maxAttempts:number):{attempts:number;delivered:boolean;states:string[];terminal:string};
export function percentile(values:readonly number[],p:number):number|null;
