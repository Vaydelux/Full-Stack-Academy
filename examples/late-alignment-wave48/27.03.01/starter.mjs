export const solve=(db,a,filter,cursor)=>({rows:db.prepare('SELECT id FROM tasks ORDER BY stamp LIMIT 2').all().map(x=>x.id)});
