export const solve=(db,actor)=>{db.prepare('UPDATE accounts SET analytics=0 WHERE id=?').run(actor);return db.prepare('SELECT analytics FROM accounts WHERE id=?').get(actor).analytics===1;};
