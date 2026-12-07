import React, { useState } from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import { blackFridayOffer, useBlackFridayOfferActive } from '@site/src/blackFridayOffer';
import { AUTOBASE_PLANS, EXTRA_DBA_HOUR_PRICE } from '../../autobasePlans.mjs';
import PostgresCostCalculator from '../PostgresCostCalculator';
import styles from './styles.module.css';

function planFeatures(plan) {
  const clusters = Number.isFinite(plan.maxClusters) ? 'Up to ' + plan.maxClusters + ' clusters' : 'Unlimited clusters';
  if (!plan.support) return [clusters, { label: 'Support SLA: Not included', supported: false }];

  const hoursLabel = plan.includedHours === 1 ? 'hour' : 'hours';
  const features = [
    clusters,
    'Up to ' + plan.includedHours + ' DBA ' + hoursLabel + '/month included',
    'Support SLA: up to ' + plan.support,
  ];
  if (plan.id === 'premium') features.push('Fully Managed Database Administration (add-on)');
  return features;
}

export default function PricingSection() {
  useBrokenLinks().collectAnchor('infrastructure-heading');
  const [monthly, setMonthly] = useState(true);
  const offerActive = useBlackFridayOfferActive();
  const showAnnualOffer = offerActive && !monthly;
  const getDisplayedPrice = (price) => (monthly ? price : price * 12);
  const getBillingLabel = () => (monthly ? 'per month' : 'per year');

  return (
    <section className={styles.section}>

      {/* ── Heading ── */}
      <div className={styles.hero}>
        <h1 className={styles.heading}>Pricing</h1>
        <p className={styles.subtitle}>
          You are not buying a tool. You are buying a{' '}
          <span className={styles.orange}>system</span>.
        </p>
        <Link className={styles.calculatorShortcut} to="#infrastructure-heading">
          Calculate your PostgreSQL costs <span aria-hidden="true">↓</span>
        </Link>
      </div>

      <div className={styles.valueStrip} aria-label="Autobase value highlights">
        <div className={styles.valueItem}>
          <span className={styles.valueNumber}>90%+</span>
          <span className={styles.valueLabel}>less manual work to deploy and manage a production PostgreSQL cluster</span>
        </div>
        <div className={styles.valueItem}>
          <span className={styles.valueNumber}>40-60%</span>
          <span className={styles.valueLabel}>lower infrastructure cost vs. managed PostgreSQL</span>
        </div>
      </div>

      {/* ── Billing switcher ── */}
      <div className={styles.switcherWrap}>
        <p className={styles.billingLabel}>Billing period</p>
        <div className={styles.switcher}>
          <button
            type="button"
            className={clsx(styles.switchBtn, !monthly && styles.switchBtnActive)}
            aria-pressed={!monthly}
            onClick={() => setMonthly(false)}
          >
            Paid yearly
          </button>
          <button
            type="button"
            className={clsx(styles.switchBtn, monthly && styles.switchBtnActive)}
            aria-pressed={monthly}
            onClick={() => setMonthly(true)}
          >
            Paid monthly
          </button>
        </div>
      </div>

      {/* ── Cards ── */}
      <div className={styles.cardsRow}>
        {AUTOBASE_PLANS.map((plan) => (
          <div
            key={plan.id}
            className={clsx(styles.card, plan.id === 'premium' && styles.cardPremium)}
          >
            <div className={styles.cardHeader}>
              <span className={styles.planId}>/{plan.id}</span>
            </div>

            {/* Body */}
            <div className={styles.cardBody}>
              <p className={styles.planName}>{plan.name}</p>

              <div className={styles.priceBlock}>
                {plan.id === 'standard' && showAnnualOffer ? (
                  <>
                    <p className={styles.price}>
                      <s>
                        <span className={styles.currency}>$</span>
                        {blackFridayOffer.renewalPrice.slice(1)}
                      </s>
                    </p>
                    <p className={styles.price}>
                      <span className={styles.currency}>$</span>
                      {blackFridayOffer.firstYearPrice.slice(1)}
                    </p>
                    <p className={styles.billing}>
                      First year. Renews at {blackFridayOffer.renewalPrice}/year.
                    </p>
                    <Link className={styles.offerLink} to="/black-friday">Black Friday offer details</Link>
                  </>
                ) : plan.price !== undefined ? (
                  <>
                    <p className={styles.price}>
                      <span className={styles.currency}>$</span>
                      {getDisplayedPrice(plan.price)}
                    </p>
                    <p className={styles.billing}>{getBillingLabel()}</p>
                  </>
                ) : null}
              </div>

              <ul className={styles.featureList}>
                {planFeatures(plan).map((feature) => {
                  const isSupported = typeof feature === 'string' || feature.supported !== false;
                  const label = typeof feature === 'string' ? feature : feature.label;

                  return (
                    <li key={label} className={styles.featureItem}>
                      <span className={styles.checkIcon} aria-hidden="true">
                        {isSupported ? '✓' : '−'}
                      </span>
                      <span>{label}</span>
                    </li>
                  );
                })}
              </ul>

              <div className={styles.ctaWrap}>
                <Link to="/docs#getting-started" className={styles.cta}>
                  <span className={styles.ctaPrompt}>&gt;</span>
                  <span className={styles.ctaText}>{plan.cta}</span>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Notes ── */}
      <div className={styles.notes}>
        <div className={styles.noteItem}>
          <span className={styles.notePrompt} aria-hidden="true">i</span>
          <span>
            DBA hours are free within your plan’s monthly allowance.
            You can buy additional hours at <strong>{'$'}{EXTRA_DBA_HOUR_PRICE}/hour</strong>.
          </span>
        </div>
        <div className={styles.noteItem}>
          <img src="/img/pricing/stripe-logo.png" alt="Stripe" className={styles.stripeLogo} />
          <span>All-in-one Payment management</span>
        </div>
      </div>

      <PostgresCostCalculator />
    </section>
  );
}
