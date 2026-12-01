export const solve=(rows,now)=>rows.filter(x=>now-x.created>=100).map(x=>x.id);
