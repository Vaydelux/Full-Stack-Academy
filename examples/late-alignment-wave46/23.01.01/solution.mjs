export const solve=(sender)=>({place:(order)=>{const total=order.qty*order.price;sender.send({id:order.id,total});return {total};}});
