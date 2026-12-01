export const solve=(short,long)=>[short,long].every(x=>x.length>0&&x.filter(v=>!v).length/x.length>=.2);
