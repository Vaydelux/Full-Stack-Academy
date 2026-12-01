export const solve=(body,invokeUseCase)=>({status:201,value:invokeUseCase(body)});
