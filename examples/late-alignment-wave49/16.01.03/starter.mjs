export const solve=load=>{const cache=new Map();return async(t,id)=>{if(!cache.has(id))cache.set(id,await load(t,id));return cache.get(id);};};
