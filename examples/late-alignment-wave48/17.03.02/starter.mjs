export const solve=(db,version,text)=>({ok:!!db.prepare('UPDATE doc SET text=?,version=version+1').run(text).changes});
