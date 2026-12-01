export const solve=(db,actor,id)=>{if(!actor)return {status:401};const row=db.prepare('SELECT id,amount FROM invoices WHERE id=?').get(id);return row?{status:200,body:{...row}}:{status:404};};
