import {containerPolicy} from '../../p6-quality/labs.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=f=>{const x=f.inspect();return containerPolicy({imageDigest:f.base.split('@')[1],uid:Number(x.Config.User.split(':')[0]),privileged:x.HostConfig.Privileged,readOnly:x.HostConfig.ReadonlyRootfs,healthcheck:Boolean(x.Config.Healthcheck),dockerSocket:(x.Mounts??[]).some(m=>m.Destination==='/var/run/docker.sock')});};
