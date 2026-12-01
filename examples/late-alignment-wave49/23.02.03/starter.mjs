export const solve=(db,id,q)=>{db.prepare('UPDATE stock SET n=n-?').run(q);try{db.prepare('INSERT INTO orders VALUES(?)').run(id);return true;}catch{return false;}};
