export const solve=()=>{const users=new Map();return {apply:e=>users.set(e.user,{...e,active:true}),allowed:u=>users.has(u)};};
