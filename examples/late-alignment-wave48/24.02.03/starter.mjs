export const solve=(db,base,text)=>{db.prepare('UPDATE note SET text=?,rev=rev+1').run(text);return {status:200};};
