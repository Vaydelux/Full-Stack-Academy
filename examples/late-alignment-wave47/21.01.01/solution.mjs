import {safeLog} from '../../p6-operations/labs.mjs';export const solve=(event,emit)=>emit({...safeLog(event),severity:event.error?'error':'info',errorCode:event.error?'request-failed':null});
