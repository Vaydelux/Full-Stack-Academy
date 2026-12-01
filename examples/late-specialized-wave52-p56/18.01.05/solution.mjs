export function args(w,h,input,output){if(w*h>65536)return null;return ['-nostdin','-v','error','-y','-i',input,'-vf','scale=64:64','-frames:v','1','-map_metadata','-1',output]}
