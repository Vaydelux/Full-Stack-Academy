export const solve=(db,id,abort)=>{db.prepare('INSERT INTO orders VALUES(?)').run(id);if(abort)return false;db.prepare('INSERT INTO outbox VALUES(?)').run(id);return true;};
