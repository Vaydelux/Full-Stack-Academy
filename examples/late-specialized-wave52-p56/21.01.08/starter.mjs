export function correlate(api,tracer,root,error){const span=tracer.startSpan('dependency');span.end();return {...error,trace:span.spanContext().traceId}}
