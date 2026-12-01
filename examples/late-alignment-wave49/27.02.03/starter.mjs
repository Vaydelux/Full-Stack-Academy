export const solve=(db,tenant,member,task)=>{db.prepare('INSERT INTO tasks VALUES(?,?,?)').run(task,tenant,member);return true;};
