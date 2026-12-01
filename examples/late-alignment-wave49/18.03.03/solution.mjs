export const solve=(docs,q)=>docs.map(x=>({id:x.id,score:x.title.includes(q)?2:x.body.includes(q)?1:0})).filter(x=>x.score).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)).map(x=>x.id);
