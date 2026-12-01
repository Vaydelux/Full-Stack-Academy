export const solve=(path,ready)=>path==='/health'?200:path==='/ready'||path==='/tasks'?ready?200:503:404;
