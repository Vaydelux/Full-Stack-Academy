export const solve=(db,tenant,member,task)=>{try{db.prepare('INSERT INTO tasks VALUES(?,?,?)').run(task,tenant,member);return true;}catch{return false;}};
