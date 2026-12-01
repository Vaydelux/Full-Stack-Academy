export const solve=(load)=>{const cache=new Map();return {read:(tenant,id)=>{if(!cache.has(id))cache.set(id,load(tenant,id));return cache.get(id);},invalidate:()=>{}};};
