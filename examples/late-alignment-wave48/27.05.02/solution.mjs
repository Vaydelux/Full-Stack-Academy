export const solve=async dependency=>{for(let i=0;i<2;i++){try{return {status:200,value:await dependency()};}catch{}}return {status:503};};
