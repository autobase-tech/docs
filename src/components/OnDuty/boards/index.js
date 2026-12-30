import { Backups, Failover, Overview, Scaling, Upgrades } from './HowItWorks';
import Savings from './Savings';
import WhereItRuns from './WhereItRuns';
import WhyTrustUs from './WhyTrustUs';

// What is on every sheet in content.js. The content gets `isRequested` (its drawer is
// open), `isShown` (it can be seen), `isOpen` (it can be used: AB-1 is not taking it away)
// and `onCue`, which tells AB-1 what to say and do.
export const contents = {
  overview: Overview,
  failover: Failover,
  backups: Backups,
  upgrades: Upgrades,
  scaling: Scaling,
  where: WhereItRuns,
  savings: Savings,
  trust: WhyTrustUs,
};
