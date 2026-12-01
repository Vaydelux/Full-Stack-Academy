export const solve=(db,e)=>{db.prepare('INSERT INTO grants VALUES(?,?)').run(e.id,e.amount);return 'applied';};
