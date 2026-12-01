export const solve=db=>db.prepare('SELECT id FROM queue ORDER BY id').all().map(x=>x.id);
