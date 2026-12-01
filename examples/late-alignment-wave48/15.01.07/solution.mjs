export const solve=x=>JSON.stringify({event:x.event,correlationId:x.correlationId,errorCode:x.error?'request-failed':null});
