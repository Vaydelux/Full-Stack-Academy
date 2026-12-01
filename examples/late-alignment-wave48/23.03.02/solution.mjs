export const solve=()=>{let v=null;return {apply:e=>{if(!v||e.revision>v.revision)v=e;},read:expected=>v&&v.revision>=expected?{status:'ready',value:v}:{status:'pending'}};};
