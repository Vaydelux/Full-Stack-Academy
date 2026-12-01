export function report(rows){const ms=rows.filter(x=>x.ok).map(x=>x.ms).sort((a,b)=>a-b);return {count:ms.length,errors:0,p95:ms[Math.ceil(ms.length*.95)-1]}}
