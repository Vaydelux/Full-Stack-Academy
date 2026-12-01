let current;export const solve=async(id,work)=>{current=id;await work();return current;};
