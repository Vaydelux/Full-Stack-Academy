export const solve=async(id,work)=>{const value=typeof id==='string'&&/^[a-z0-9-]{1,32}$/.test(id)?id:'generated';await work();return value;};
