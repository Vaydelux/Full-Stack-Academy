export const solve=(flags,actor,op)=>op.kind==='read'?flags[actor.tenant]:((flags[op.tenant]=op.enabled),true);
