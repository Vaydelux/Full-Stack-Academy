export const solve=(db,a,id,text)=>!a?.active||a.role!=='editor'?0:db.prepare('UPDATE docs SET text=? WHERE id=? AND tenant=? AND locked=0').run(text,id,a.tenant).changes;
