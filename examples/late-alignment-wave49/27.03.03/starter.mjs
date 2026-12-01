export const solve=(db,id,abort)=>{db.prepare('INSERT INTO assignment VALUES(?)').run(id);return !abort;};
