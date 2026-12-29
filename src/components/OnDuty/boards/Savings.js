import React, { useState } from 'react';
import Link from '@docusaurus/Link';
import { compareManagedBills, estimatePlan, MONTHS_PER_YEAR } from '@site/src/components/PostgresCostCalculator/costModel.mjs';
import { INFRASTRUCTURE_COSTS } from '@site/src/infrastructureCosts.mjs';
import Choice from '../Choice';
import shared from './shared.module.css';
import styles from './Savings.module.css';

// Prices and arithmetic come from the calculator on the pricing page. This board
// only shows its published examples for one cluster.
const PROVIDERS = {
  AWS: {
    label: 'AWS',
    service: 'Amazon RDS for PostgreSQL',
    machines: 'Your EC2 instances and disks',
    assumptions: 'On-Demand in us-east-1, 730 hours a month. RDS Multi-AZ with two readable standbys against three EC2 nodes.',
  },
  GCP: {
    label: 'Google Cloud',
    service: 'Cloud SQL for PostgreSQL',
    machines: 'Your VM instances and disks',
    assumptions: 'On-demand in us-central1, 730 hours a month. Cloud SQL bills four nodes because its standby serves failover only. Autobase runs on three.',
  },
  Azure: {
    label: 'Azure',
    service: 'Azure Database for PostgreSQL',
    machines: 'Your virtual machines and disks',
    assumptions: 'Pay-as-you-go in East US, 730 hours a month. Same VM type on both sides, Premium SSD for the managed service and Standard SSD for Autobase.',
  },
};
const providerOptions = Object.entries(PROVIDERS).map(([value, { label }]) => ({ value, label }));
const sizeOptions = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
];

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 0 });
// "500 GiB" stays on one line.
const keepUnits = (text) => text.replace(/(\d) /g, '$1\u00a0');

export default function Savings() {
  const [provider, setProvider] = useState('AWS');
  const [size, setSize] = useState('small');

  const { service, machines, assumptions } = PROVIDERS[provider];
  const example = INFRASTRUCTURE_COSTS[size].providers.find(({ name }) => name === provider);
  const plan = estimatePlan(1);
  const { autobaseBill, monthlySavings, savingsShare } = compareManagedBills({
    currentBill: example.managed,
    infrastructure: example.autobase,
    plan,
  });
  const isCheaper = monthlySavings > 0;
  const scale = Math.max(example.managed, autobaseBill);

  // Every line starts where the previous one ended, so the last bar is the gap
  // between the two bills.
  const lines = [
    { id: 'managed', label: service, from: 0, amount: example.managed },
    { id: 'infrastructure', label: machines, from: 0, amount: example.autobase },
    { id: 'plan', label: `Autobase ${plan.name} plan`, from: example.autobase, amount: plan.price },
    {
      id: 'difference',
      label: isCheaper ? 'You keep' : 'Extra cost',
      from: Math.min(example.managed, autobaseBill),
      amount: Math.abs(monthlySavings),
    },
  ];

  return (
    <>
      <div className={styles.filters}>
        <Choice label="Cloud" isLabelHidden options={providerOptions} value={provider} onChange={setProvider} />
        <Choice label="Cluster size" isLabelHidden options={sizeOptions} value={size} onChange={setSize} />
      </div>

      <p className={styles.result} aria-live="polite">
        <strong>{usd.format(Math.abs(monthlySavings) * MONTHS_PER_YEAR)}</strong>{' '}
        <span>
          {isCheaper ? 'less' : 'more'} per year than {service}.
          {savingsShare !== null && ` That is ${percent.format(Math.abs(savingsShare))} ${isCheaper ? 'off' : 'on top of'} the bill.`}
        </span>
      </p>

      <div className={styles.receipt}>
        <p className={styles.caption}>
          <span>One primary and two replicas, each with {keepUnits(example.label)}</span>
          <span>per month</span>
        </p>
        <dl>
          {lines.map(({ id, label, from, amount }) => (
            <div key={id} className={styles.line} data-line={id}>
              <dt>{label}</dt>
              <dd className={styles.track} aria-hidden="true">
                <span style={{ left: `${(from / scale) * 100}%`, width: `${(amount / scale) * 100}%` }} />
              </dd>
              <dd className={styles.amount}>{usd.format(amount)}</dd>
            </div>
          ))}
        </dl>
      </div>

      <p className={shared.note}>
        {assumptions} Compute and storage only: backup and network charges are excluded.{' '}
        <Link to="/pricing#infrastructure-heading">Open the full calculator</Link>
      </p>
    </>
  );
}
