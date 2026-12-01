export const solve=(db,tenant,q)=>db.query('SELECT id,similarity(name,$1) score FROM docs WHERE similarity(name,$1)>0.2 ORDER BY score DESC,id',[q]);
