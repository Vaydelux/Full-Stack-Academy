export function plan(size,input,output){if(size>1000000)return null;return ['-nostdin','-v','error','-y','-i',input,'-frames:v','1','-vf','scale=64:64',output]}
