export const solve=(db,a,id)=>db.prepare('SELECT * FROM docs WHERE id=?').get(id)??null;
