export const solve=({state,paidUntil,now})=>state!=='cancelled'&&now<=paidUntil;
