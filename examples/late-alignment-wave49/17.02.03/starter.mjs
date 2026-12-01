export const solve=async(job,send)=>{try{await send(job);return {id:job.id,state:'delivered'};}catch{return {id:job.id,state:'failed'};}};
