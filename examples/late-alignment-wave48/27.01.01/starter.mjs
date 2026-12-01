export const solve=(db,actor,id,title)=>{db.prepare('UPDATE tasks SET title=? WHERE id=?').run(title,id);return 200;};
