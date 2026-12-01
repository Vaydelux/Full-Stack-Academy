export const solve=(db,e)=>{db.prepare('INSERT INTO events VALUES(?,?)').run(e.id,e.kind);return 'accepted';};
