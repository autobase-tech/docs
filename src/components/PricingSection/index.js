import React, { useState } from 'react';
import Link from '@docusaurus/Link';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import { blackFridayOffer, useBlackFridayOfferActive } from '@site/src/blackFridayOffer';
import { AUTOBASE_PLANS, EXTRA_DBA_HOUR_PRICE } from '../../autobasePlans.mjs';
import Choice from '../Site/Choice';
import Title, { Lead } from '../Site/Title';
import actions from '../Site/actions.module.css';
import { START_PATH } from '../Site/links';
import styles from './styles.module.css';

const billingPeriods = [
  { label: 'Paid yearly', value: 'year' },
  { label: 'Paid monthly', value: 'month' },
];
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

function planFeatures(plan) {
  const clusters = Number.isFinite(plan.maxClusters) ? 'Up to ' + plan.maxClusters + ' clusters' : 'Unlimited clusters';
  if (!plan.support) return [clusters, { label: 'Support SLA: Not included', supported: false }];

  const hoursLabel = plan.includedHours === 1 ? 'hour' : 'hours';
  const features = [
    clusters,
    'Up to ' + plan.includedHours + ' DBA ' + hoursLabel + '/month included',
    'Support SLA: up to ' + plan.support,
  ];
  if (plan.id === 'premium') features.push('Fully Managed Database Administration (on request)');
  return features;
}

function Price({ plan, period, hasOffer }) {
  if (hasOffer) {
    return (
      <div className={styles.price}>
        <p className={styles.amount}><s>{blackFridayOffer.renewalPrice}</s> {blackFridayOffer.firstYearPrice}</p>
        <p>First year. Renews at {blackFridayOffer.renewalPrice}/year.</p>
        <Link className={actions.link} to="/black-friday">Black Friday offer details</Link>
      </div>
    );
  }
  return (
    <div className={styles.price}>
      <p className={styles.amount}>{usd.format(period === 'month' ? plan.price : plan.price * 12)}</p>
      <p>per {period}</p>
    </div>
  );
}

export default function PricingSection() {
  useBrokenLinks().collectAnchor('infrastructure-heading');
  const [period, setPeriod] = useState('month');
  const offerActive = useBlackFridayOfferActive();

  return (
    <section className={styles.section} aria-labelledby="pricing-title">
      <Title as="h1" id="pricing-title" first="Pricing" />
      <Lead>You’re not buying a tool. <span>You’re buying a system.</span></Lead>

      <div className={styles.controls}>
        <Choice label="Billing" options={billingPeriods} value={period} onChange={setPeriod} />
        <Link className={actions.link} to="#infrastructure-heading">Calculate your PostgreSQL costs</Link>
      </div>

      <ul className={styles.plans}>
        {AUTOBASE_PLANS.map((plan) => (
          <li key={plan.id} className={styles.plan}>
            <h2>{plan.name}</h2>
            <Price
              plan={plan}
              period={period}
              hasOffer={plan.id === 'standard' && offerActive && period === 'year'}
            />
            <ul className={styles.features}>
              {planFeatures(plan).map((feature) => {
                const { label, supported = true } = typeof feature === 'string' ? { label: feature } : feature;
                return <li key={label} data-missing={!supported || undefined}>{label}</li>;
              })}
            </ul>
            <Link to={START_PATH} className={plan.price === 0 ? actions.primary : actions.secondary}>{plan.cta}</Link>
          </li>
        ))}
      </ul>

      <div className={styles.notes}>
        <p>
          DBA hours are free within your plan’s monthly allowance.
          You can buy additional hours at <strong>{'$'}{EXTRA_DBA_HOUR_PRICE}/hour</strong>.
        </p>
        <p className={styles.payment}>
          <img src="/img/pricing/stripe-logo.png" alt="Stripe" className={styles.stripeLogo} />
          All-in-one payment management
        </p>
      </div>
    </section>
  );
}
