export const solve=(docs,q)=>docs.filter(x=>(x.title+' '+x.body).includes(q));
