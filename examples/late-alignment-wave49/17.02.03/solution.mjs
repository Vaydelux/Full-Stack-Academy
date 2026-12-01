export const solve=async(job,send)=>{try{const r=await send(job);return {id:job.id,state:r.accepted?'accepted':'rejected'};}catch{return {id:job.id,state:'uncertain'};}};
