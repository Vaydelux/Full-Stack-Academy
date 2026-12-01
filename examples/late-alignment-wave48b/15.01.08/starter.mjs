export const solve=(db,actor,op,issue)=>{if(op.kind==='upload'){db.prepare('INSERT INTO docs VALUES(?,?)').run(op.id,op.tenant);return 201;}if(op.kind==='link')return issue(op.id);return 200;};
