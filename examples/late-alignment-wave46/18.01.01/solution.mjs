import {inspectUpload} from '../../p5-integrations/labs.mjs';export const solve=(input,actor)=>({...inspectUpload(input),tenantId:actor.tenantId,ownerId:actor.userId,status:'quarantined'});
