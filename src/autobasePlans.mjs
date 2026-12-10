export const EXTRA_DBA_HOUR_PRICE = 300;

export const AUTOBASE_PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    price: 0,
    maxClusters: 2,
    includedHours: 0,
    support: null,
    cta: 'Try Free',
  },
  {
    id: 'standard',
    name: 'Standard',
    price: 256,
    maxClusters: 5,
    includedHours: 1,
    support: '24 hours (5×8)',
    cta: 'Start now',
  },
  {
    id: 'professional',
    name: 'Professional',
    price: 1024,
    maxClusters: 20,
    includedHours: 5,
    support: '8 hours (5×8)',
    cta: 'Launch production',
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 4096,
    maxClusters: Infinity,
    includedHours: 15,
    support: '1 hour (7×24)',
    cta: 'Scale with Autobase',
  },
];
