import React from 'react';
import { AUTOBASE_PLANS, EXTRA_DBA_HOUR_PRICE } from '../../autobasePlans.mjs';
import { LIMITS, readNumber } from './costModel.mjs';
import styles from './styles.module.css';

export const SCENARIOS = [
  { id: 'current', name: 'Current setup', short: 'Current' },
  { id: 'optimized', name: 'Optimized setup', short: 'Optimized' },
  { id: 'autobase', name: 'With Autobase', short: 'Autobase' },
];

export const DEFAULT_RATE = 8500 / 160;
export const US_DBA_RATE = Math.round((104620 / 2080) * 100) / 100;
export const WAGE_SOURCE = 'https://www.bls.gov/ooh/computer-and-information-technology/database-administrators.htm';
export const OPERATION_NAMES = [
  'Provisioning and configuration',
  'Backups and restore testing',
  'Upgrades and patching',
  'Scaling and failover drills',
  'Monitoring and incident response',
];

export function NumberField({ label, value, onChange, max, min = 0, integer = false, placeholder, inline = false }) {
  const invalid = value !== '' && readNumber(value, max, { min, integer }) === null;
  return (
    <label className={inline ? styles.inlineField : styles.field}>
      <span className={inline ? styles.srOnly : undefined}>{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        step={integer ? 1 : 'any'}
        value={value}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {invalid && <small>Enter {integer ? 'a whole number' : 'a value'} from {min} to {max.toLocaleString('en-US')}.</small>}
    </label>
  );
}

export function ScenarioFields({ title, values, update, suffix, max }) {
  return (
    <fieldset className={styles.scenarioFields}>
      <legend>{title}</legend>
      <div className={styles.threeFields}>
        {SCENARIOS.map(({ id, short }) => (
          <NumberField
            key={id}
            label={short + ' ' + suffix}
            value={values[id]}
            onChange={(value) => update(id, value)}
            max={max}
            placeholder={id === 'current' ? '0' : 'Same as now'}
          />
        ))}
      </div>
    </fieldset>
  );
}

export function OperationInputs({ taskMode, setTaskMode, tasks, updateTask }) {
  return (
    <details className={styles.disclosure}>
      <summary>Estimate DBA time by operation</summary>
      <div className={styles.disclosureBody}>
        <label className={styles.check}>
          <input type="checkbox" checked={taskMode} onChange={(event) => setTaskMode(event.target.checked)} />
          Use these workloads to calculate team hours
        </label>
        <p className={styles.help}>Enter events for the whole fleet per month. A quarterly task is about 0.33 events per month. Blank alternative times use the current time.</p>
        {taskMode && (
          <div className={styles.tableScroll}>
            <table className={styles.dataTable}>
              <caption className={styles.srOnly}>Hands-on minutes per event for monthly PostgreSQL operations</caption>
              <thead>
                <tr>
                  <th scope="col">Operation</th>
                  <th scope="col">Events/mo</th>
                  <th scope="col">Current min</th>
                  <th scope="col">Optimized min</th>
                  <th scope="col">Autobase min</th>
                </tr>
              </thead>
              <tbody>
                {OPERATION_NAMES.map((name, index) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    {['count', 'current', 'optimized', 'autobase'].map((key) => (
                      <td key={key}>
                        <NumberField
                          label={name + ' ' + (key === 'count' ? 'events per month' : key + ' minutes')}
                          inline
                          max={key === 'count' ? LIMITS.occurrences : LIMITS.minutes}
                          value={tasks[index][key]}
                          onChange={(value) => updateTask(index, key, value)}
                          placeholder={key === 'count' ? '0' : ''}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </details>
  );
}

export default function Assumptions({ values, update, updateScenario, showOptimizedBill = true }) {
  return (
    <details className={styles.disclosure}>
      <summary>Adjust savings, support and migration</summary>
      <div className={styles.disclosureBody}>
        {showOptimizedBill && (
          <>
            <NumberField
              label="Optimized infrastructure bill (USD/mo)"
              value={values.optimizedBill}
              onChange={(value) => update('optimizedBill', value)}
              placeholder="Same as current"
              max={LIMITS.spend}
            />
            <p className={styles.help}>Use a quote for right-sized compute, a better rate or lower storage costs at the same availability and recovery targets.</p>
          </>
        )}
        <ScenarioFields
          title="Other monthly software and support bills (USD)"
          suffix="other bills"
          max={LIMITS.spend}
          values={values.other}
          update={(id, value) => updateScenario('other', id, value)}
        />
        <div className={styles.twoFields}>
          <label className={styles.field}>
            <span>Minimum Autobase support response</span>
            <select value={values.minimumPlan} onChange={(event) => update('minimumPlan', event.target.value)}>
              {AUTOBASE_PLANS.map(({ id, support }) => (
                <option key={id} value={id}>{support ? 'Up to ' + support : 'No SLA required'}</option>
              ))}
            </select>
          </label>
          <NumberField
            label="Autobase DBA hours needed per month"
            value={values.supportHours}
            onChange={(value) => update('supportHours', value)}
            max={LIMITS.hours}
          />
        </div>
        <p className={styles.help}>Additional DBA hours cost {'$'}{EXTRA_DBA_HOUR_PRICE}/h beyond the plan allowance. Enter your own team’s hours in the DBA time fields.</p>
        <fieldset className={styles.scenarioFields}>
          <legend>One-time changes and migration</legend>
          <div className={styles.twoFields}>
            <NumberField
              label="Optimized one-time costs (USD)"
              value={values.optimizedTransition}
              onChange={(value) => update('optimizedTransition', value)}
              max={LIMITS.spend}
              placeholder="0"
            />
            <NumberField
              label="Autobase one-time costs (USD)"
              value={values.autobaseTransition}
              onChange={(value) => update('autobaseTransition', value)}
              max={LIMITS.spend}
              placeholder="0"
            />
            <NumberField
              label="Optimized one-time DBA hours"
              value={values.optimizedTransitionHours}
              onChange={(value) => update('optimizedTransitionHours', value)}
              max={LIMITS.hours}
              placeholder="0"
            />
            <NumberField
              label="Autobase one-time DBA hours"
              value={values.autobaseTransitionHours}
              onChange={(value) => update('autobaseTransitionHours', value)}
              max={LIMITS.hours}
              placeholder="0"
            />
          </div>
        </fieldset>
        <p className={styles.help}>Enter one-time bills for parallel environments and services. Use the hours fields for your team’s preparation and cutover work.</p>
      </div>
    </details>
  );
}
