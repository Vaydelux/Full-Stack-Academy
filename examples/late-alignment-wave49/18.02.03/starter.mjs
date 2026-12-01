export const solve=async(adapter,job)=>({state:'delivered',result:await adapter(job)});
