export function project(row,actor){return row.tenant===actor?{id:row.id,title:row.title}:null}
