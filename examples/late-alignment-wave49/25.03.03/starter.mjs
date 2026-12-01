export const solve=(points,r)=>points.filter(p=>Math.abs(p.x)<=r&&Math.abs(p.y)<=r).map(p=>p.id);
