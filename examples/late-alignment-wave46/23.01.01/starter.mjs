export const solve=(sender)=>({place:(order)=>{const total=order.qty*order.price;sender.send('Order '+order.id+' total '+total);return {total};}});
