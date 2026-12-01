export const solve=()=>{let cache;return {read:(path,user,load)=>({value:cache??=load(),header:'public, max-age=60'}),purge:()=>{cache=undefined;}};};
