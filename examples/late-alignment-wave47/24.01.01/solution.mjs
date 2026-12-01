export const solve=(context,request,native)=>context.origin==='app://localhost'&&context.permission===true&&request.command==='camera'?native('camera'):{status:'denied'};
