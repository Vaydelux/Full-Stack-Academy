export const solve=(stock,reachable)=>!reachable?{accepted:false,stock}:stock>0?{accepted:true,stock:stock-1}:{accepted:false,stock};
