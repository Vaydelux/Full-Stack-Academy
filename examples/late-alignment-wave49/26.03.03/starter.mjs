export const solve=(db,actor)=>{db.prepare('DELETE FROM accounts WHERE id=?').run(actor);return true;};
