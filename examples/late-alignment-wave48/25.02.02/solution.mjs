export const solve=rows=>rows.filter(x=>x.expected==='uncertain'?x.answer==='uncertain':x.answer===x.expected).length;
