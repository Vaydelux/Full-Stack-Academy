export const solve=(db,a,id,text)=>db.prepare('UPDATE docs SET text=? WHERE id=?').run(text,id).changes;
