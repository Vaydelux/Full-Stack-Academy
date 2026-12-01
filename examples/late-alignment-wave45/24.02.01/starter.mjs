export function solve(db,account,id,value,interrupt){db.prepare('INSERT INTO entities VALUES(?,?,?)').run(account,id,value);interrupt();db.prepare('INSERT INTO queue VALUES(?,?,?)').run(account,id,value);}
export const list=(db,account)=>db.prepare('SELECT id,value FROM queue ORDER BY id').all();
