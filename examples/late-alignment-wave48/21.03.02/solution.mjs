export const solve=x=>x.queue>100&&x.work<50?'limit-admission':x.work>100&&x.queue<50?'inspect-dependency':'collect-evidence';
