export function allowed(room,actor){return room.tenant===actor.tenant&&room.members.includes(actor.id)}
