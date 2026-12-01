export function child(api,tracer,parent,name){return tracer.startSpan(name,{},api.trace.setSpan(api.context.active(),parent))}
