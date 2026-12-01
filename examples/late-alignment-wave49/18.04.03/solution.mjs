export const solve=async(send,id,delay)=>{for(let n=0;n<3;n++){const r=await send(id);if(r==='success'||r==='permanent')return r;if(n<2)await delay(100*2**n);}return 'exhausted';};
