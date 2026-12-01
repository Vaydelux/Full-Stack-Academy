export const solve=(required,rows,commit)=>required.every(n=>rows.some(r=>r.name===n&&r.status==='passed'));
