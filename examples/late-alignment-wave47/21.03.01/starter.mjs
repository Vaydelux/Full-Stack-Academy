export const solve=x=>({severity:x.impact==='unavailable'?'SEV1':'SEV2',escalate:!x.owner,recoveryVerified:!!x.owner});
