import HowItWorks from './HowItWorks';
import Savings from './Savings';
import WhereItRuns from './WhereItRuns';
import WhyTrustUs from './WhyTrustUs';

// What AB-1 brings for every topic in content.js. A board gets `isRequested` (its
// drawer is open), `isOpen` (the visitor can see it) and `incidents`, the callbacks
// that change AB-1's mood.
export const boards = { how: HowItWorks, savings: Savings, where: WhereItRuns, trust: WhyTrustUs };
