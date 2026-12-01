export const solve=(samples,limit)=>({pass:samples.reduce((a,b)=>a+b,0)/samples.length<=limit});
