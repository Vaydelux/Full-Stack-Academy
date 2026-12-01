export const solve=(input,reserve)=>!Number.isSafeInteger(input?.quantity)||input.quantity<=0?{status:400}:{status:reserve(input.quantity)?200:409};
