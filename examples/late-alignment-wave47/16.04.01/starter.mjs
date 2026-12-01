export const solve=(db,id,abort,publish)=>{if(abort)return false;db.prepare('INSERT INTO orders VALUES(?)').run(id);try{publish(id);}catch{}return true;};
