export const solve=()=>{let value;const events=[];return {apply:e=>{value=e;events.push(e);},read:()=>value,replay:c=>events};};
