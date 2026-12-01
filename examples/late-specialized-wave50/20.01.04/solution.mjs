export function mounts(volume,path){return ['-v',volume+':/data','-v',path+':/config:ro']}
