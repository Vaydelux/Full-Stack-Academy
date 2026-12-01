export const solve=(stock,command,emit)=>{emit({type:'StockReserved',id:command.id,amount:command.amount});return command.amount<=stock?stock-command.amount:stock;};
