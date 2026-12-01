export const solve=(challenge,actor,token,now)=>challenge.tenant===actor.tenant&&challenge.token===token&&now<challenge.expires;
