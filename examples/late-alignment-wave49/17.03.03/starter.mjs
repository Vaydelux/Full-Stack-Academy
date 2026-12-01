export const solve=(doc,clock)=>{const people=new Set();return {beat:u=>people.add(u.id),read:()=>[...people],doc:()=>doc};};
