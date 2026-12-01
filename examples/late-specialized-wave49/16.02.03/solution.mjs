export const solve=(operations,existing)=>[...new Set([...existing,...operations.filter(x=>x.state==='pending').map(x=>x.id)])].sort();
