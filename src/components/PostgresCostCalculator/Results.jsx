import React from 'react';
import { SCENARIOS } from './Assumptions';
import { compareToCurrent } from './costModel.mjs';
import styles from './styles.module.css';

export const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

const decimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });
const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 });

function Change({ comparison, firstYear }) {
  if (!comparison) return null;
  const cash = firstYear ? comparison.firstYearSavings : comparison.monthlySavings;
  const hours = Math.round(comparison.hoursFreed * 10) / 10;
  return (
    <p className={styles.delta}>
      <span className={cash < 0 ? styles.increase : undefined}>
        {cash === 0
          ? 'Same cash cost'
          : usd.format(Math.abs(cash)) + (cash > 0 ? ' less cash spend' : ' more cash spend')}
      </span>
      {hours !== 0 && (
        <span>{decimal.format(Math.abs(hours))} h/mo {hours > 0 ? 'freed' : 'more team time'}</span>
      )}
    </p>
  );
}

function Breakdown({ estimates }) {
  const rows = [
    ['Infrastructure / mo', (estimate) => usd.format(estimate.infrastructure)],
    ['Other bills / mo', (estimate) => usd.format(estimate.other)],
    ['Autobase plan / mo', (estimate) => usd.format(estimate.plan?.price ?? 0)],
    ['Extra Autobase DBA / mo', (estimate) => usd.format(estimate.plan?.extraCost ?? 0)],
    ['Team time / mo', (estimate) => decimal.format(estimate.hours) + ' h'],
    ['Cost of team time / mo', (estimate) => usd.format(estimate.labor)],
    ['Cash spend / mo', (estimate) => usd.format(estimate.monthlySpend)],
    ['Total cost / mo', (estimate) => usd.format(estimate.monthlyTotal)],
    ['One-time cash spend', (estimate) => usd.format(estimate.transitionSpend)],
    ['One-time total cost', (estimate) => usd.format(estimate.transitionTotal)],
    ['Total cost in year one', (estimate) => usd.format(estimate.firstYearTotal)],
  ];

  return (
    <details className={styles.disclosure}>
      <summary>See the cost breakdown</summary>
      <div className={styles.tableScroll}>
        <table className={styles.dataTable}>
          <caption className={styles.srOnly}>Cost breakdown for the three scenarios</caption>
          <thead>
            <tr>
              <th scope="col">Cost</th>
              {SCENARIOS.map(({ id, short }) => <th key={id} scope="col">{short}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, show]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {SCENARIOS.map(({ id }) => <td key={id}>{estimates[id] ? show(estimates[id]) : '—'}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function ScalingResult({ estimate }) {
  if (!estimate) return null;
  const { resources, costs, performanceMultiplier } = estimate;

  return (
    <div className={styles.scalingResult} aria-live="polite">
      <strong>Scale-up checkpoint</strong>
      {resources && (
        <>
          <span>Planned capacity vs. current: {decimal.format(resources.plannedCpuVsCurrent)}× CPU · {decimal.format(resources.plannedRamVsCurrent)}× RAM</span>
          <span>Right-sized target uses {percent.format(resources.optimizedCpuVsPlanned)} of planned CPU and {percent.format(resources.optimizedRamVsPlanned)} of planned RAM.</span>
          <span>Right-sized target vs. current: {percent.format(resources.optimizedCpuVsCurrent)} CPU · {percent.format(resources.optimizedRamVsCurrent)} RAM</span>
        </>
      )}
      {performanceMultiplier !== null && <span>Measured workload speed change: {decimal.format(performanceMultiplier)}×</span>}
      {costs && (
        <>
          <span className={costs.avoidedVsPlanned < 0 ? styles.increase : undefined}>
            {costs.avoidedVsPlanned === 0
              ? 'Right-sized and scale-up quotes are equal.'
              : usd.format(Math.abs(costs.avoidedVsPlanned)) + '/mo ' + (costs.avoidedVsPlanned > 0 ? 'below' : 'above') + ' the planned scale-up quote.'}
          </span>
          {costs.optimizedVsCurrent !== null && (
            <span className={costs.optimizedVsCurrent < 0 ? styles.increase : undefined}>
              {costs.optimizedVsCurrent === 0
                ? 'Right-sized infrastructure quote equals the current infrastructure bill.'
                : usd.format(Math.abs(costs.optimizedVsCurrent)) + '/mo ' + (costs.optimizedVsCurrent > 0 ? 'below' : 'above') + ' the current infrastructure bill.'}
            </span>
          )}
        </>
      )}
      {!resources && <span>Complete all six resource fields to compare capacity.</span>}
      {!costs && <span>Add both scale-up and right-sized quotes to calculate avoided infrastructure spend.</span>}
    </div>
  );
}

export default function Results({ estimates, scaleUp, firstYear, setFirstYear, hourlyBilling }) {
  const basis = firstYear ? 'firstYearTotal' : 'monthlyTotal';
  const scale = Math.max(1, ...Object.values(estimates).map((estimate) => estimate?.[basis] ?? 0));
  const plan = estimates.autobase?.plan;

  return (
    <section className={styles.results} aria-labelledby="postgres-cost-results">
      <div className={styles.panelHeader}>
        <h3 id="postgres-cost-results">Estimated costs</h3>
        <div className={styles.period} aria-label="Estimate period" role="group">
          <button type="button" aria-pressed={!firstYear} onClick={() => setFirstYear(false)}>Monthly</button>
          <button type="button" aria-pressed={firstYear} onClick={() => setFirstYear(true)}>Year one</button>
        </div>
      </div>
      <p className={styles.help}>
        {firstYear ? '12 months of running costs plus one-time costs.' : 'Infrastructure, support and the cost of DBA time.'}
      </p>
      <div className={styles.resultList} aria-live="polite">
        {SCENARIOS.map(({ id, name }) => {
          const estimate = estimates[id];
          const total = estimate?.[basis];
          const comparison = id === 'current' ? null : compareToCurrent(estimates.current, estimate);
          return (
            <article key={id} aria-label={name} className={styles.result}>
              <div className={styles.resultLine}>
                <h4>{name}</h4>
                <strong>{estimate ? usd.format(total) : '—'}</strong>
              </div>
              <div className={styles.track} aria-hidden="true">
                <span className={styles[id]} style={{ width: (estimate ? total / scale * 100 : 0) + '%' }} />
              </div>
              {estimate && id === 'current' && (
                <p className={styles.delta}>
                  {usd.format(firstYear ? estimate.monthlySpend * 12 : estimate.monthlySpend)} in cash spend
                </p>
              )}
              <Change comparison={comparison} firstYear={firstYear} />
              {comparison && estimate.transitionSpend > 0 && (
                <p className={styles.help}>
                  {comparison.paybackMonths === null
                    ? 'No cash payback at these costs.'
                    : 'Cash payback in ' + (comparison.paybackMonths < 0.1 ? '<0.1' : decimal.format(comparison.paybackMonths)) + ' months.'}
                </p>
              )}
            </article>
          );
        })}
      </div>
      {(!estimates.current || !estimates.autobase) && (
        <p className={styles.help} role="status">Enter valid infrastructure bills and hours to complete the comparison.</p>
      )}
      <ScalingResult estimate={scaleUp} />
      {plan && (
        <div className={styles.plan}>
          <strong>{plan.name} · {usd.format(plan.price)}/mo</strong>
          <span>
            {plan.includedHours} DBA h/mo included
            {plan.extraHours > 0 && ' · ' + decimal.format(plan.extraHours) + ' extra h/mo at ' + usd.format(plan.extraCost)}
          </span>
        </div>
      )}
      <p className={styles.help}>
        {hourlyBilling
          ? 'Cash spend includes hourly DBA fees.'
          : 'Staff time contributes to total cost. Cash spend reflects bills and purchased services.'}
      </p>
      <Breakdown estimates={estimates} />
    </section>
  );
}
