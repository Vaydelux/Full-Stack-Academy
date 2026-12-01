export const solve=(db,a,id)=>{const x=db.prepare('SELECT id,title FROM docs WHERE id=? AND tenant=?').get(id,a.tenant);return x?{...x}:null;};
