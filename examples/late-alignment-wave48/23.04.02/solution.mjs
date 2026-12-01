export const solve=async (discover,send)=>{for(let i=0;i<2;i++){const ready=(await discover()).find(x=>x.ready);if(ready)return send(ready.url);}return {status:503};};
