export const solve=(db,actor,input)=>({status:200,rows:db.prepare('SELECT * FROM audit ORDER BY id').all().map(x=>({...x}))});
