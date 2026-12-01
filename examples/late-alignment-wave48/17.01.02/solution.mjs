export const solve=()=>{let value;const events=[];return {apply:e=>{if(!value||e.version>value.version){value=e;events.push(e);}},read:()=>value,replay:c=>events.filter(e=>e.version>c)};};
