export const solve=async dependency=>({status:200,value:await dependency()});
