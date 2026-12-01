export const solve=(mail,ids,send)=>{for(const id of ids){const job=mail.claim(id);if(job){send(id);mail.settle(id,{success:true});}}};
