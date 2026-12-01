export const solve=(points,r)=>points.filter(p=>p.x*p.x+p.y*p.y<=r*r).map(p=>p.id);
