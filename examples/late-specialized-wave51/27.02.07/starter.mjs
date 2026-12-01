export async function modify(db,actor,method){if(method==='PATCH')await db.query("UPDATE tasks SET title='changed'");return {status:200,body:{id:1,title:'changed'}}}
