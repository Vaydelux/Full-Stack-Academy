export const solve=(required,rows)=>rows.length===required.length&&new Set(rows.map(x=>x.name)).size===required.length&&required.every(n=>rows.some(x=>x.name===n&&x.status==='passed'));
