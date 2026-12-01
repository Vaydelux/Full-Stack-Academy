export const solve=(total,failed,target)=>({pass:!total||failed/total<=1-target,remaining:Math.round(total*(1-target))-failed});
