export function select(events,tenant,last){return events.filter(x=>x.tenant===tenant&&x.id>last)}
