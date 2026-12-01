export function select(actor,row){if(!actor)return {status:401};if(actor!==row.tenant)return {status:404};return {status:200,body:{id:row.id,title:row.title}}}
