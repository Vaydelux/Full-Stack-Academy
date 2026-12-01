export const solve=(db,principal,input,outcome)=>db.prepare('INSERT INTO audit(actor,action,target,outcome) VALUES(?,?,?,?)').run(principal,input.action,input.target,outcome);
