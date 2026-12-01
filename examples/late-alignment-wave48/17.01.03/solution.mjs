export const solve=(events,cursor)=>cursor<events[0].id-1?{status:409,events:[]}:{status:200,events:events.filter(e=>e.id>cursor)};
