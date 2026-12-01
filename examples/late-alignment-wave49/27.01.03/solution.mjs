export const solve=(actor,task)=>!actor?{status:401}:!task||task.tenant!==actor.tenant?{status:404}:{status:200,task:{id:task.id,title:task.title}};
