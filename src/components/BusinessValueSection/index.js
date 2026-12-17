import React from 'react';
import Link from '@docusaurus/Link';
import { INFRASTRUCTURE_COSTS, formatCurrency } from '@site/src/infrastructureCosts.mjs';
import { compareManagedBills, estimatePlan, MONTHS_PER_YEAR } from '../PostgresCostCalculator/costModel.mjs';
import styles from './styles.module.css';

const profile = INFRASTRUCTURE_COSTS.large;
const aws = profile.providers.find((provider) => provider.name === 'AWS');
const plan = estimatePlan(1);
const { autobaseBill, monthlySavings, savingsShare } = compareManagedBills({
  currentBill: aws.managed,
  infrastructure: aws.autobase,
  plan,
});
const savingsPercent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 });
const annualSavings = monthlySavings * MONTHS_PER_YEAR;

export default function BusinessValueSection() {
  return (
    <section id="economics" className={styles.section} aria-labelledby="business-value-title">
      <div className={styles.grid}>
        <div className={styles.copy}>
          <p className={styles.label}><span aria-hidden="true">//</span> The economics</p>
          <h2 id="business-value-title">What could you save?</h2>
          <p>Managed Postgres charges a premium on top of the same cloud servers. Run on plain VMs with Autobase and keep the managed experience without the markup.</p>
          <Link to="/pricing#infrastructure-heading">Compare costs for your setup <span aria-hidden="true">→</span></Link>
        </div>
        <div className={styles.example}>
          <h3>One Postgres cluster</h3>
          <p>AWS On-Demand (us-east-1) · One primary and two replicas<br />{aws.label} per node</p>
          <dl className={styles.comparison}>
            <div className={styles.costRow}>
              <dt>Amazon RDS for PostgreSQL</dt>
              <dd>{formatCurrency.format(aws.managed)}<small> / mo</small></dd>
            </div>
            <div className={`${styles.costRow} ${styles.autobaseCost}`} style={{'--bar-width': `${autobaseBill / aws.managed * 100}%`}}>
              <dt>Autobase for PostgreSQL</dt>
              <dd>{formatCurrency.format(autobaseBill)}<small> / mo</small></dd>
            </div>
          </dl>
          <dl className={styles.savings}>
            <div>
              <dt>Lower monthly costs</dt>
              <dd>{savingsPercent.format(savingsShare)}</dd>
            </div>
            <div>
              <dt>Estimated annual savings</dt>
              <dd>{formatCurrency.format(annualSavings)}</dd>
            </div>
          </dl>
          <p className={styles.planNote}>Includes infrastructure and the Autobase {plan.name} plan.</p>
        </div>
      </div>
    </section>
  );
}
