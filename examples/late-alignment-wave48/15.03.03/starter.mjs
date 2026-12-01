export const solve=(db,tenant,name,sort)=>db.prepare('SELECT name FROM profiles WHERE name=? ORDER BY name').all(name).map(x=>x.name);
