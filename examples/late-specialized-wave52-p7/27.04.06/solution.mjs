export function report(rows){const ms=rows.map(x=>x.ms).sort((a,b)=>a-b);return {count:rows.length,errors:rows.filter(x=>!x.ok).length,p95:ms[Math.ceil(ms.length*.95)-1]}}
