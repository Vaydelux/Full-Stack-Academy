export const solve=(rows,now)=>rows.filter(x=>!x.active&&!x.held&&now-x.created>=({debug:100,audit:1000}[x.kind]??Infinity)).map(x=>x.id).sort();
