import React, { useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Choice from '../Site/Choice';
import Title from '../Site/Title';
import actions from '../Site/actions.module.css';
import { AUTOBASE_PLANS } from '../../autobasePlans.mjs';
import { INFRASTRUCTURE_COSTS } from '../../infrastructureCosts.mjs';
import {
  compareDiyTime,
  compareManagedBills,
  estimatePlan,
  LIMITS,
  MONTHS_PER_YEAR,
  readNumber,
} from './costModel.mjs';
import styles from './styles.module.css';

const MODES = [
  { label: 'Managed', value: 'managed', controls: 'calculator-managed' },
  { label: 'Self-managed', value: 'self-managed', controls: 'calculator-self-managed' },
];

const MANAGED_SERVICE_NAMES = {
  AWS: 'Amazon RDS for PostgreSQL',
  GCP: 'Google Cloud SQL for PostgreSQL',
  Azure: 'Azure Database for PostgreSQL',
};

const EXAMPLES = Object.entries(INFRASTRUCTURE_COSTS).flatMap(([size, profile]) =>
  profile.providers.map((provider) => ({
    ...provider,
    id: provider.name.toLowerCase() + '-' + size,
    label: provider.label ?? profile.label,
  })),
).sort((first, second) => first.name.localeCompare(second.name, 'en'));
const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});
const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 });
const decimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

function NumberField({ label, value, onChange, max, min = 0, integer = false }) {
  const invalid = value !== '' && readNumber(value, max, { min, integer }) === null;
  return (
    <label className={styles.field}>
      <span>{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        step={integer ? 1 : 'any'}
        value={value}
        aria-invalid={invalid || undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {invalid && <small>Enter {integer ? 'a whole number' : 'a number'} from {min} to {max.toLocaleString('en-US')}.</small>}
    </label>
  );
}

function EstimateTable({ label, groups }) {
  return (
    <table className={styles.billTable}>
      <thead><tr><th scope="col">{label}</th><th scope="col">Monthly</th><th scope="col">Annual</th></tr></thead>
      {groups.map(({ name, rows }, index) => (
        <tbody key={name || index} className={name ? styles.grouped : undefined}>
          {name && <tr className={styles.group}><th scope="rowgroup" colSpan={3}>{name}</th></tr>}
          {rows.map(({ label: rowLabel, monthly, annual = monthly * MONTHS_PER_YEAR, kind }) => (
            <tr key={rowLabel} className={kind ? styles[kind] : undefined}>
              <th scope="row">{rowLabel}</th>
              <td>{usd.format(monthly)}</td>
              <td>{usd.format(annual)}</td>
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  );
}

function ManagedResult({ currentBill, infrastructure, plan }) {
  const estimate = compareManagedBills({ currentBill, infrastructure, plan });
  if (!estimate) {
    return <p className={styles.help}>Enter valid monthly bills and a cluster count to compare costs.</p>;
  }

  const { autobaseBill, monthlySavings, savingsShare } = estimate;
  const direction = monthlySavings > 0 ? 'less' : 'more';
  return (
    <>
      <p className={styles.impact}>
        {monthlySavings === 0 ? <strong>Same annual cost</strong> : (
          <>
            <strong>{usd.format(Math.abs(monthlySavings) * MONTHS_PER_YEAR)}</strong> {direction} per year
            {savingsShare !== null && <> · {percent.format(Math.abs(savingsShare))} {monthlySavings > 0 ? 'lower' : 'higher'}</>}
            <span>{usd.format(Math.abs(monthlySavings))} {direction} per month</span>
          </>
        )}
      </p>
      <EstimateTable label="Cost" groups={[
        { name: 'Today', rows: [{ label: 'Managed PostgreSQL', monthly: currentBill }] },
        {
          name: 'With Autobase',
          rows: [
            { label: 'Self-hosted infrastructure', monthly: infrastructure },
            { label: 'Autobase ' + plan.name + ' plan', monthly: plan.price },
            { label: 'Total with Autobase', monthly: autobaseBill, kind: 'subtotal' },
          ],
        },
        { rows: [{ label: monthlySavings < 0 ? 'Extra cost' : 'Savings', monthly: Math.abs(monthlySavings), kind: 'total' }] },
      ]} />
    </>
  );
}

function ManagedCalculator({ sources }) {
  const [exampleId, setExampleId] = useState('aws-small');
  const [clusterCount, setClusterCount] = useState('1');
  const [current, setCurrent] = useState('');
  const [selfHosted, setSelfHosted] = useState('');
  const example = EXAMPLES.find(({ id }) => id === exampleId);
  const clusters = readNumber(clusterCount, LIMITS.clusters, { min: 1, integer: true });
  const plan = estimatePlan(clusters);
  const currentBill = example ? (clusters === null ? null : example.managed * clusters) : readNumber(current, LIMITS.spend);
  const infrastructure = example ? (clusters === null ? null : example.autobase * clusters) : readNumber(selfHosted, LIMITS.spend);

  return (
    <div className={styles.workspace}>
      <div>
        <section className={styles.inputs} aria-labelledby="managed-cost-inputs">
          <h3 id="managed-cost-inputs">Your managed setup</h3>
          <label className={styles.field}>
            <span>Compare using</span>
            <select value={exampleId} onChange={(event) => setExampleId(event.target.value)}>
              <optgroup label="Published examples">
                {EXAMPLES.map(({ id, name, label }) => (
                  <option key={id} value={id}>{name} · {label}</option>
                ))}
              </optgroup>
              <optgroup label="Your numbers">
                <option value="custom">My own bills or quotes</option>
              </optgroup>
            </select>
          </label>
          {!example && (
            <>
              <div className={styles.twoFields}>
                <NumberField label="Managed bill (USD/mo)" value={current} onChange={setCurrent} max={LIMITS.spend} />
                <NumberField label="Self-hosted infrastructure (USD/mo)" value={selfHosted} onChange={setSelfHosted} max={LIMITS.spend} />
              </div>
              <p className={styles.help}>Use totals for all clusters at comparable availability and recovery targets.</p>
            </>
          )}
          <NumberField label="Number of clusters" value={clusterCount} onChange={setClusterCount} max={LIMITS.clusters} min={1} integer />
          {example && (
            <p className={styles.help}>
              {MANAGED_SERVICE_NAMES[example.name]} vs Autobase for PostgreSQL.
              <br />
              {example.name === 'GCP'
                ? 'Example compute and storage costs for high availability with two read replicas.'
                : 'Example compute and storage costs. One primary and two replicas per cluster.'}
              {example.name === 'AWS' && (
                <span className={styles.exampleDetails}>
                  On-Demand in us-east-1 (730 hours/month). RDS Multi-AZ {example.rdsInstance} vs. EC2 {example.ec2Instance}. Specs are per node, with gp3 at 12,000 IOPS and 500 MiB/s. Backup and network charges are excluded.
                </span>
              )}
              {example.name === 'Azure' && (
                <span className={styles.exampleDetails}>
                  Pay-as-you-go in East US (730 hours/month) with {example.vmInstance} on both sides.
                  Flexible Server uses a primary, an HA standby and one read replica with Premium SSD.
                  Autobase uses Standard SSD LRS ({example.diskTier}). Each node is billed for {example.diskSize} of storage.
                  Disk transactions, backup and network charges are excluded.
                </span>
              )}
              {example.name === 'GCP' && (
                <span className={styles.exampleDetails}>
                  On-demand in Iowa (us-central1), 730 hours/month, with SSDs and the listed specs per node. Autobase runs on {example.vmInstance}.
                  Cloud SQL Enterprise bills for four nodes because its HA standby serves failover only.
                  Autobase uses three because both replicas serve reads and Patroni can promote one for failover.
                  Excludes backup and network charges.
                </span>
              )}
            </p>
          )}
        </section>
        <div className={styles.formNotes}>
          <p className={styles.help}>
            With Autobase, you run PostgreSQL on your own infrastructure, avoiding the premium charged by managed cloud services.
            The calculator includes both infrastructure costs and your Autobase subscription.
          </p>
          {sources}
        </div>
      </div>
      <section className={styles.results} aria-labelledby="managed-cost-results">
        <h3 id="managed-cost-results">Estimated bills</h3>
        <div className={styles.estimate} aria-live="polite">
          <ManagedResult currentBill={currentBill} infrastructure={infrastructure} plan={plan} />
        </div>
      </section>
    </div>
  );
}

function SelfManagedCalculator({ sources }) {
  const [engineerCount, setEngineerCount] = useState('1');
  const [before, setBefore] = useState('160');
  const [after, setAfter] = useState('15');
  const [monthlyEngineerCost, setMonthlyEngineerCost] = useState('8500');
  const [planId, setPlanId] = useState('premium');
  const plan = AUTOBASE_PLANS.find(({ id }) => id === planId);
  const annualPlanCost = plan.price * MONTHS_PER_YEAR;
  const estimate = compareDiyTime({
    engineers: readNumber(engineerCount, LIMITS.engineers, { min: 1, integer: true }),
    currentHours: readNumber(before, LIMITS.hours),
    autobaseHours: readNumber(after, LIMITS.hours),
    monthlyEngineerCost: readNumber(monthlyEngineerCost, LIMITS.spend),
  });
  const annualNetValue = estimate && estimate.annualTimeValue - annualPlanCost;

  return (
    <div className={styles.workspace}>
      <div>
        <section className={styles.inputs} aria-labelledby="self-managed-cost-inputs">
          <h3 id="self-managed-cost-inputs">Your team's time</h3>
          <div className={styles.twoFields}>
            <NumberField label="Engineers responsible" value={engineerCount} onChange={setEngineerCount} max={LIMITS.engineers} min={1} integer />
            <NumberField label="Cost per engineer (USD/mo)" value={monthlyEngineerCost} onChange={setMonthlyEngineerCost} max={LIMITS.spend} />
          </div>
          <div className={styles.twoFields}>
            <NumberField label="Hours today (h/mo per engineer)" value={before} onChange={setBefore} max={LIMITS.hours} />
            <NumberField label="Hours with Autobase (h/mo per engineer)" value={after} onChange={setAfter} max={LIMITS.hours} />
          </div>
          <label className={styles.field}>
            <span>Autobase plan</span>
            <select value={planId} onChange={(event) => setPlanId(event.target.value)}>
              {AUTOBASE_PLANS.map(({ id, name, price }) => (
                <option key={id} value={id}>{name} · {usd.format(price)}/mo</option>
              ))}
            </select>
          </label>
        </section>
        <div className={styles.formNotes}>
          <p className={styles.help}>Autobase automates routine PostgreSQL operations, freeing up your engineers for work that requires their expertise.</p>
          <p className={styles.help}>
            “Hours with Autobase” is an estimate. Premium includes Fully Managed Database Administration on request, which can reduce your team’s operational workload to zero.
          </p>
          {sources}
        </div>
      </div>
      <section className={styles.results} aria-labelledby="self-managed-cost-results">
        <h3 id="self-managed-cost-results">Net value of time saved</h3>
        <div className={styles.estimate} aria-live="polite">
          {estimate ? (
            <>
              <p className={styles.impact}>
                <strong>{usd.format(annualNetValue)}</strong> per year
                <span>
                  {estimate.hoursFreed === 0
                    ? 'Same team hours'
                    : decimal.format(Math.abs(estimate.annualHoursFreed)) + (estimate.hoursFreed > 0 ? ' engineering hours freed per year' : ' more engineering hours per year')}
                  {estimate.hoursFreed !== 0 && (
                    <> · {decimal.format(Math.abs(estimate.hoursFreed))} h/mo</>
                  )}
                </span>
              </p>
              <EstimateTable label="Estimate" groups={[{
                rows: [
                  { label: estimate.hoursFreed < 0 ? 'Cost of extra time' : 'Value of freed time', monthly: estimate.timeValue, annual: estimate.annualTimeValue },
                  { label: 'Autobase ' + plan.name + ' subscription', monthly: 0 - plan.price, annual: 0 - annualPlanCost },
                  { label: 'Net value', monthly: estimate.timeValue - plan.price, annual: annualNetValue, kind: 'total' },
                ],
              }]} />
            </>
          ) : (
            <p className={styles.help}>Enter a team size, hours for both setups and a monthly cost per engineer.</p>
          )}
        </div>
      </section>
    </div>
  );
}

export default function PostgresCostCalculator() {
  const economics = useBaseUrl('/Autobase_PostgreSQL_Stack_and_Economics.pdf');
  const [mode, setMode] = useState('managed');
  const sources = <p className={styles.sources}><a className={actions.link} href={economics}>Infrastructure and engineering assumptions (PDF)</a></p>;

  return (
    <section className={styles.section} aria-labelledby="infrastructure-heading">
      <Title id="infrastructure-heading" first="Your numbers." second="My math." />
      <div className={styles.header}>
        <span aria-hidden="true">How do you run PostgreSQL today?</span>
        <Choice label="How do you run PostgreSQL today?" isLabelHidden options={MODES} value={mode} onChange={setMode} />
      </div>
      <div id="calculator-managed" hidden={mode !== 'managed'}><ManagedCalculator sources={sources} /></div>
      <div id="calculator-self-managed" hidden={mode !== 'self-managed'}><SelfManagedCalculator sources={sources} /></div>
    </section>
  );
}
