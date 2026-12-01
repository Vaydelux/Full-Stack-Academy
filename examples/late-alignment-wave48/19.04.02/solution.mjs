export const solve=(samples,limit)=>{const s=[...samples].sort((a,b)=>a-b),p95=s[Math.ceil(s.length*.95)-1];return {p95,pass:p95<=limit};};
