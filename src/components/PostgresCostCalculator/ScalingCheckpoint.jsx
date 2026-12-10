import React from 'react';
import { NumberField } from './Assumptions';
import { LIMITS } from './costModel.mjs';
import styles from './styles.module.css';

export const AIRFLOW_CASE = {
  currentCpu: '8',
  currentRam: '8',
  plannedCpu: '32',
  plannedRam: '16',
  optimizedCpu: '4',
  optimizedRam: '4',
  performanceMultiplier: '10',
};

const ROWS = [
  ['Current server', 'currentCpu', 'currentRam'],
  ['Planned scale-up', 'plannedCpu', 'plannedRam'],
  ['After query and configuration work', 'optimizedCpu', 'optimizedRam'],
];

export default function ScalingCheckpoint({
  enabled,
  setEnabled,
  values,
  update,
  optimizedBill,
  updateOptimizedBill,
}) {
  const loadCase = () => {
    for (const [key, value] of Object.entries(AIRFLOW_CASE)) update(key, value);
  };

  return (
    <section className={styles.scalingCheckpoint} aria-labelledby="scaling-checkpoint-heading">
      <div className={styles.scalingHeader}>
        <div>
          <h4 id="scaling-checkpoint-heading">Before scaling: test workload efficiency</h4>
          <p>More CPU or RAM may leave a slow query plan, missing indexes or poor settings unchanged. Compare the scale-up quote with a measured, right-sized result.</p>
        </div>
        <label className={styles.check}>
          <input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} />
          Add scale-up comparison
        </label>
      </div>

      {enabled && (
        <div className={styles.scalingBody}>
          <div className={styles.caseNote}>
            <div>
              <strong>Illustrative Airflow case</strong>
              <span>8 vCPU / 8 GB → planned 32 vCPU / 16 GB → 4 vCPU / 4 GB after query, index and settings work, with a reported 10× speed improvement.</span>
            </div>
            <button type="button" className={styles.quietButton} onClick={loadCase}>Load case values</button>
          </div>
          <p className={styles.help}>This is one supplied case, not a benchmark or a default savings claim. Replace every value with measurements from your workload.</p>

          <div className={styles.tableScroll}>
            <table className={styles.dataTable}>
              <caption className={styles.srOnly}>Current, planned and optimized database server resources</caption>
              <thead>
                <tr>
                  <th scope="col">Stage</th>
                  <th scope="col">vCPU</th>
                  <th scope="col">RAM (GB)</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map(([label, cpu, ram]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {[cpu, ram].map((key) => (
                      <td key={key}>
                        <NumberField
                          inline
                          label={label + (key.endsWith('Cpu') ? ' vCPU' : ' RAM in GB')}
                          value={values[key]}
                          onChange={(value) => update(key, value)}
                          max={LIMITS.resources}
                          min={0.01}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.threeFields}>
            <NumberField
              label="Planned scale-up infrastructure (USD/mo)"
              value={values.plannedBill}
              onChange={(value) => update('plannedBill', value)}
              max={LIMITS.spend}
              placeholder="Use a quote"
            />
            <NumberField
              label="Right-sized infrastructure (USD/mo)"
              value={optimizedBill}
              onChange={updateOptimizedBill}
              max={LIMITS.spend}
              placeholder="Use a quote"
            />
            <NumberField
              label="Measured speed change (×)"
              value={values.performanceMultiplier}
              onChange={(value) => update('performanceMultiplier', value)}
              max={LIMITS.performanceMultiplier}
              min={0.01}
              placeholder="Optional"
            />
          </div>
          <p className={styles.help}>Use the same node or fleet scope in all resource rows. Resource ratios and speed are informational. Only actual monthly bills or like-for-like quotes change the cost estimate. Benchmark the same workload, HA topology, backup policy and recovery targets.</p>
        </div>
      )}
    </section>
  );
}
