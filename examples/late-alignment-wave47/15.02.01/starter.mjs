export const solve=(members,actor,tenant,action)=>{const m=members.find(x=>x.actor===actor);return !!m&&(['read','edit','export'].includes(action));};
