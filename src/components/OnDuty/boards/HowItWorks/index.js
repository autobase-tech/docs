import React from 'react';
import Cluster from './Cluster';
import Fleet from './Fleet';
import Scenario from './Scenario';
import Timeline from './Timeline';
import { backups } from './backups.mjs';
import { failover } from './failover.mjs';
import { overview } from './overview.mjs';
import { scaling } from './scaling.mjs';
import { upgrades } from './upgrades.mjs';

// The tabs of "How it works".
export const Overview = (props) => <Scenario story={overview} Drawing={Fleet} {...props} />;
export const Failover = (props) => <Scenario story={failover} Drawing={Cluster} {...props} />;
export const Backups = (props) => <Scenario story={backups} Drawing={Timeline} {...props} />;
export const Upgrades = (props) => <Scenario story={upgrades} Drawing={Cluster} {...props} />;
export const Scaling = (props) => <Scenario story={scaling} Drawing={Cluster} {...props} />;
