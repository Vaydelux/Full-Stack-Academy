export const solve=(bytes,type)=>({accepted:type==='application/pdf'&&bytes.subarray(0,5).toString()==='%PDF-',ready:false});
